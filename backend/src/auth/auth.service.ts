import {
  Injectable,
  ConflictException,
  UnauthorizedException,
  Logger,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import * as bcrypt from 'bcrypt';
import { Request } from 'express';
import { Response } from 'express';
import { User, UserDocument } from '../user/schemas/user.schema';
import { SignUpDto } from './dto/sign-up.dto';
import { SignInDto } from './dto/sign-in.dto';
import {
  AuthTokensService,
  REFRESH_TOKEN_COOKIE,
  REFRESH_TOKEN_EXPIRY,
} from './auth-tokens.service';

const COOKIE_OPTIONS = {
  httpOnly: true,
  secure: process.env.NODE_ENV === 'production',
  sameSite: 'strict' as const,
  path: '/',
};

@Injectable()
export class AuthService {
  private readonly logger = new Logger(AuthService.name);

  constructor(
    @InjectModel(User.name) private userModel: Model<UserDocument>,
    private jwtService: JwtService,
    private authTokensService: AuthTokensService,
  ) {}

  async signUp(
    signUpDto: SignUpDto,
    req: Request,
    res: Response,
  ): Promise<{ accessToken: string; user: { id: string; email: string; name: string } }> {
    const { email, name, password } = signUpDto;

    const existingUser = await this.userModel.findOne({ email }).exec();
    if (existingUser) {
      this.logger.warn(`Sign up attempt with existing email: ${email}`);
      throw new ConflictException('User with this email already exists');
    }

    const saltRounds = 12;
    const hashedPassword = await bcrypt.hash(password, saltRounds);

    const user = await this.userModel.create({
      email,
      name,
      password: hashedPassword,
    });

    this.logger.log(`New user registered: ${user.email}`);
    const accessToken = this.authTokensService.generateAccessToken(user);
    const { token: refreshToken, expiresAt } =
      await this.authTokensService.createRefreshToken(user, req);

    this.setRefreshTokenCookie(res, refreshToken, expiresAt);

    return {
      accessToken,
      user: { id: user._id.toString(), email: user.email, name: user.name },
    };
  }

  async signIn(
    signInDto: SignInDto,
    req: Request,
    res: Response,
  ): Promise<{ accessToken: string; user: { id: string; email: string; name: string } }> {
    const { email, password } = signInDto;

    const user = await this.userModel.findOne({ email }).select('+password').exec();
    if (!user) {
      this.logger.warn(`Sign in attempt for non-existent user: ${email}`);
      throw new UnauthorizedException('Invalid email or password');
    }

    const isPasswordValid = await bcrypt.compare(password, user.password);
    if (!isPasswordValid) {
      this.logger.warn(`Invalid password attempt for user: ${email}`);
      throw new UnauthorizedException('Invalid email or password');
    }

    this.logger.log(`User signed in: ${user.email}`);
    const accessToken = this.authTokensService.generateAccessToken(user);
    const { token: refreshToken, expiresAt } =
      await this.authTokensService.createRefreshToken(user, req);

    this.setRefreshTokenCookie(res, refreshToken, expiresAt);

    return {
      accessToken,
      user: { id: user._id.toString(), email: user.email, name: user.name },
    };
  }

  async refresh(
    refreshToken: string,
    req: Request,
    res: Response,
  ): Promise<{ accessToken: string; user: { id: string; email: string; name: string } }> {
    const user = await this.authTokensService.validateRefreshToken(refreshToken);
    if (!user) {
      throw new UnauthorizedException('Invalid or expired refresh token');
    }

    const userDoc = await this.userModel.findById(user._id).exec();
    if (!userDoc) {
      throw new UnauthorizedException('User not found');
    }

    const { token: newRefreshToken, expiresAt } =
      await this.authTokensService.rotateRefreshToken(refreshToken, userDoc, req);

    this.setRefreshTokenCookie(res, newRefreshToken, expiresAt);

    const accessToken = this.authTokensService.generateAccessToken(userDoc);

    return {
      accessToken,
      user: {
        id: userDoc._id.toString(),
        email: userDoc.email,
        name: userDoc.name,
      },
    };
  }

  async logout(refreshToken: string | undefined, res: Response): Promise<void> {
    if (refreshToken) {
      await this.authTokensService.revokeRefreshToken(refreshToken);
    }
    this.clearRefreshTokenCookie(res);
  }

  async getProfile(userId: string): Promise<{ id: string; email: string; name: string }> {
    const user = await this.userModel.findById(userId).exec();
    if (!user) {
      throw new UnauthorizedException('User not found');
    }
    return {
      id: user._id.toString(),
      email: user.email,
      name: user.name,
    };
  }

  private setRefreshTokenCookie(res: Response, token: string, expiresAt: Date): void {
    res.cookie(REFRESH_TOKEN_COOKIE, token, {
      ...COOKIE_OPTIONS,
      maxAge: REFRESH_TOKEN_EXPIRY * 1000,
      expires: expiresAt,
    });
  }

  private clearRefreshTokenCookie(res: Response): void {
    res.clearCookie(REFRESH_TOKEN_COOKIE, { ...COOKIE_OPTIONS, path: '/' });
  }
}
