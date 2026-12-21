import { Body, Controller, Post } from '@nestjs/common';
import { AuthService } from './auth.service.js';
import { AuthResponseDto } from './dto/auth-response.dto.js';
import { RegisterDto } from './dto/register.dto.js';

@Controller('auth')
export class AuthController {
    constructor (private readonly authService: AuthService){}

    @Post()
    async register(@Body() registerDto: RegisterDto): Promise<AuthResponseDto>{
        return await this.authService.register(registerDto)
    }
}
