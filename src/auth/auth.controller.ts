import { Body, Controller, Get, HttpCode, Post } from '@nestjs/common';
import { ApiResponse, ApiTags } from '@nestjs/swagger';
import { ApiErrors } from '../shared/api-errors.decorator';
import { AuthService } from './auth.service';
import { Authenticated } from './decorators/access.decorators';
import { Anonymous } from './decorators/anonymous.decorator';
import { RequestUser } from './decorators/request-user.decorator';
import { LoginDto, RefreshTokenDto, RegisterDto } from './dto/auth-input.dto';
import { AccountView, ProfileView, TokensView } from './dto/auth-views.dto';

@ApiTags('auth')
@Controller('auth')
export class AuthController {
  constructor(private readonly auth: AuthService) {}

  @Anonymous()
  @Post('register')
  @ApiResponse({ status: 201, type: AccountView })
  @ApiErrors({
    400: 'Некоректна пошта або пароль коротший за 8 символів',
    409: 'Пошта вже зареєстрована',
  })
  register(@Body() body: RegisterDto): Promise<AccountView> {
    return this.auth.register(body);
  }

  @Anonymous()
  @Post('login')
  @HttpCode(200)
  @ApiResponse({ status: 200, type: TokensView })
  @ApiErrors({ 401: 'Неправильна пошта або пароль' })
  login(@Body() body: LoginDto): Promise<TokensView> {
    return this.auth.login(body);
  }

  @Anonymous()
  @Post('refresh')
  @HttpCode(200)
  @ApiResponse({ status: 200, type: TokensView })
  @ApiErrors({ 401: 'Токен не знайдено, прострочений або вже використаний' })
  refresh(@Body() body: RefreshTokenDto): Promise<TokensView> {
    return this.auth.refresh(body.refreshToken);
  }

  @Post('logout')
  @HttpCode(204)
  @Authenticated()
  @ApiResponse({ status: 204, description: 'Refresh-токен відкликано' })
  @ApiErrors({ 404: 'Токен не належить користувачу або не існує' })
  logout(
    @RequestUser('userId') userId: string,
    @Body() body: RefreshTokenDto,
  ): Promise<void> {
    return this.auth.logout(userId, body.refreshToken);
  }

  @Get('me')
  @Authenticated()
  @ApiResponse({ status: 200, type: ProfileView })
  me(@RequestUser('userId') userId: string): Promise<ProfileView> {
    return this.auth.profile(userId);
  }
}
