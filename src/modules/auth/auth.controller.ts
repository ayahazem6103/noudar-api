import { Body, Controller, HttpCode, HttpStatus, Post, UseGuards } from '@nestjs/common';
import { AuthService } from './auth.service.js';
import { GetUser } from './common/decorators/get-user.decorator.js';
import { JwtAuthGuard } from './common/guards/jwt-auth.guard.js';
import { AuthResponseDto } from './dto/auth-response.dto.js';
import { LoginDto } from './dto/login.dto.js';
import { RegisterDto } from './dto/register.dto.js';
import { RefreshTokenGuard } from './guards/refresh-token.guard.js';

@Controller('auth')
export class AuthController {
    constructor (private readonly authService: AuthService){}

    @Post("/register")
    @HttpCode(HttpStatus.CREATED)
    async register(@Body() registerDto: RegisterDto): Promise<AuthResponseDto>{
        return await this.authService.register(registerDto)
    }

    @UseGuards(RefreshTokenGuard)
    @Post("/refresh")
    @HttpCode(HttpStatus.OK)
    async refesh(@GetUser('id') userId: string): Promise<AuthResponseDto>{
        return await this.authService.refreshTokens(userId)
    }

    @Post("/login")
    @HttpCode(HttpStatus.OK)
    async login(@Body() loginDto: LoginDto): Promise<AuthResponseDto>{
        return await this.authService.login(loginDto)
    }


    @UseGuards(JwtAuthGuard)
    @Post("/logout")
    @HttpCode(HttpStatus.OK)
    async logout(@GetUser('id') userId: string): Promise<{message: string}>{
        if(await this.authService.logout(userId)){
            return {message: "Logout Successfully"};
        }
        
        return {message: "Couldn't logout"};
    }
}
