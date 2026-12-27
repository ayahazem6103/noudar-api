import { Body, Controller, Post } from '@nestjs/common';
import { AuthService } from './auth.service.js';
import { AuthResponseDto, LoginResponseDto } from './dto/auth-response.dto.js';
import { LoginDto } from './dto/login.dto.js';
import { RegisterDto } from './dto/register.dto.js';

@Controller('auth')
export class AuthController {
    constructor (private readonly authService: AuthService){}

    @Post()
    async register(@Body() registerDto: RegisterDto): Promise<AuthResponseDto>{
        return await this.authService.register(registerDto)
    }

    @Post("/login")
    async login(@Body() loginDto: LoginDto): Promise<LoginResponseDto>{
        return await this.authService.login(loginDto)
    }
}
