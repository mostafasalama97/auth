import {
  Controller,
  Post,
  Get,
  Body,
  Req,
  Res,
  UsePipes,
  HttpCode,
  HttpStatus,
  UnauthorizedException,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiBearerAuth,
  ApiBody,
} from '@nestjs/swagger';
import type { Request, Response } from 'express';
import { AuthService } from './auth.service';
import { SignUpDto } from './dto/sign-up.dto';
import { SignInDto } from './dto/sign-in.dto';
import { Public } from './decorators/public.decorator';
import { CurrentUser } from './decorators/current-user.decorator';
import { User } from '../user/schemas/user.schema';
import { REFRESH_TOKEN_COOKIE } from './auth-tokens.service';
import { JoiValidationPipe } from '../common/pipes/joi-validation.pipe';
import { signUpSchema, signInSchema } from './schemas/auth.validation';

@ApiTags('auth')
@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Public()
  @Post('signup')
  @UsePipes(new JoiValidationPipe(signUpSchema))
  @ApiOperation({ summary: 'Register a new user' })
  @ApiBody({ type: SignUpDto })
  @ApiResponse({ status: 201, description: 'User successfully registered', schema: { example: { accessToken: 'eyJ...', user: { id: '...', email: 'user@example.com', name: 'John Doe' } } } })
  @ApiResponse({ status: 400, description: 'Validation error - invalid email, name (min 3 chars), or password (min 8 chars, 1 letter, 1 number, 1 special char)' })
  @ApiResponse({ status: 409, description: 'User with this email already exists' })
  async signUp(@Body() signUpDto: SignUpDto, @Req() req: Request, @Res({ passthrough: true }) res: Response) {
    return this.authService.signUp(signUpDto, req, res);
  }

  @Public()
  @Post('signin')
  @HttpCode(HttpStatus.OK)
  @UsePipes(new JoiValidationPipe(signInSchema))
  @ApiOperation({ summary: 'Sign in with email and password' })
  @ApiBody({ type: SignInDto })
  @ApiResponse({ status: 200, description: 'Successfully signed in', schema: { example: { accessToken: 'eyJ...', user: { id: '...', email: 'user@example.com', name: 'John Doe' } } } })
  @ApiResponse({ status: 400, description: 'Validation error - invalid email format' })
  @ApiResponse({ status: 401, description: 'Invalid email or password' })
  async signIn(@Body() signInDto: SignInDto, @Req() req: Request, @Res({ passthrough: true }) res: Response) {
    return this.authService.signIn(signInDto, req, res);
  }

  @Public()
  @Post('refresh')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Refresh access token using refresh token cookie' })
  @ApiResponse({ status: 200, description: 'New access token issued', schema: { example: { accessToken: 'eyJ...', user: { id: '...', email: 'user@example.com', name: 'John Doe' } } } })
  @ApiResponse({ status: 401, description: 'Invalid or expired refresh token - requires refresh_token cookie' })
  async refresh(@Req() req: Request, @Res({ passthrough: true }) res: Response) {
    const refreshToken = req.cookies?.[REFRESH_TOKEN_COOKIE];
    if (!refreshToken) {
      throw new UnauthorizedException('Refresh token required');
    }
    return this.authService.refresh(refreshToken, req, res);
  }

  @Public()
  @Post('logout')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Logout - revoke refresh token and clear cookie' })
  @ApiResponse({ status: 200, description: 'Successfully logged out', schema: { example: { message: 'Logged out successfully' } } })
  async logout(@Req() req: Request, @Res({ passthrough: true }) res: Response) {
    const refreshToken = req.cookies?.[REFRESH_TOKEN_COOKIE];
    await this.authService.logout(refreshToken, res);
    return { message: 'Logged out successfully' };
  }

  @Get('me')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Get current user profile (protected)' })
  @ApiResponse({ status: 200, description: 'Returns current user profile', schema: { example: { id: '...', email: 'user@example.com', name: 'John Doe' } } })
  @ApiResponse({ status: 401, description: 'Unauthorized - invalid or missing Bearer token' })
  async getProfile(@CurrentUser() user: User) {
    return this.authService.getProfile(user._id.toString());
  }
}
