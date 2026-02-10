import { Injectable, UnauthorizedException, Logger } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { createHash } from 'crypto';
import { randomBytes } from 'crypto';
import { Request } from 'express';
import { User, UserDocument } from '../user/schemas/user.schema';
import { RefreshToken, RefreshTokenDocument } from './schemas/refresh-token.schema';

export const REFRESH_TOKEN_COOKIE = 'refresh_token';
export const ACCESS_TOKEN_EXPIRY = 15 * 60; // 15 minutes
export const REFRESH_TOKEN_EXPIRY = 7 * 24 * 60 * 60; // 7 days

@Injectable()
export class AuthTokensService {
  private readonly logger = new Logger(AuthTokensService.name);

  constructor(
    private jwtService: JwtService,
    private configService: ConfigService,
    @InjectModel(RefreshToken.name) private refreshTokenModel: Model<RefreshTokenDocument>,
  ) {}

  hashToken(token: string): string {
    return createHash('sha256').update(token).digest('hex');
  }

  generateAccessToken(user: UserDocument): string {
    const payload = { sub: user._id.toString(), email: user.email };
    return this.jwtService.sign(payload, {
      secret: this.configService.get<string>('JWT_ACCESS_SECRET', 'access-secret-change-me'),
      expiresIn: ACCESS_TOKEN_EXPIRY,
    });
  }

  generateRefreshToken(): string {
    return randomBytes(64).toString('hex');
  }

  async createRefreshToken(
    user: UserDocument,
    req: Request,
  ): Promise<{ token: string; expiresAt: Date }> {
    const token = this.generateRefreshToken();
    const tokenHash = this.hashToken(token);
    const expiresAt = new Date(Date.now() + REFRESH_TOKEN_EXPIRY * 1000);

    const ip = this.getClientIp(req);
    const userAgent = req.get('user-agent') || undefined;

    await this.refreshTokenModel.create({
      userId: user._id,
      tokenHash,
      expiresAt,
      ip,
      userAgent,
    });

    return { token, expiresAt };
  }

  async rotateRefreshToken(
    oldToken: string,
    user: UserDocument,
    req: Request,
  ): Promise<{ token: string; expiresAt: Date }> {
    const oldHash = this.hashToken(oldToken);
    const existing = await this.refreshTokenModel.findOne({
      tokenHash: oldHash,
      revoked: false,
    });

    if (!existing) {
      this.logger.warn('Refresh token reuse or invalid - possible theft');
      await this.revokeAllUserTokens(user._id.toString());
      throw new UnauthorizedException('Invalid or expired refresh token');
    }

    if (existing.expiresAt < new Date()) {
      await this.refreshTokenModel.updateOne(
        { _id: existing._id },
        { revoked: true },
      );
      throw new UnauthorizedException('Refresh token expired');
    }

    const newToken = this.generateRefreshToken();
    const newHash = this.hashToken(newToken);
    const expiresAt = new Date(Date.now() + REFRESH_TOKEN_EXPIRY * 1000);
    const ip = this.getClientIp(req);
    const userAgent = req.get('user-agent') || undefined;

    const newDoc = await this.refreshTokenModel.create({
      userId: user._id,
      tokenHash: newHash,
      expiresAt,
      ip,
      userAgent,
    });

    existing.replacedBy = newDoc._id;
    existing.revoked = true;
    await existing.save();

    return { token: newToken, expiresAt };
  }

  async validateRefreshToken(token: string): Promise<User | null> {
    const hash = this.hashToken(token);
    const doc = await this.refreshTokenModel
      .findOne({ tokenHash: hash, revoked: false })
      .populate<{ userId: UserDocument }>('userId')
      .exec();

    if (!doc || doc.expiresAt < new Date()) return null;
    return doc.userId as unknown as User;
  }

  async revokeRefreshToken(token: string): Promise<void> {
    const hash = this.hashToken(token);
    await this.refreshTokenModel.updateOne(
      { tokenHash: hash },
      { revoked: true },
    );
  }

  async revokeAllUserTokens(userId: string): Promise<void> {
    await this.refreshTokenModel.updateMany(
      { userId },
      { revoked: true },
    );
  }

  getClientIp(req: Request): string {
    const forwarded = req.get('x-forwarded-for');
    if (forwarded) return forwarded.split(',')[0].trim();
    return req.ip || req.socket?.remoteAddress || 'unknown';
  }
}
