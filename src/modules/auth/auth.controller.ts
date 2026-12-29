import { Body, Controller, HttpCode, HttpStatus, Post, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiResponse } from '@nestjs/swagger';
import { AuthService } from './auth.service.js';
import { GetUser } from './common/decorators/get-user.decorator.js';
import { JwtAuthGuard } from './common/guards/jwt-auth.guard.js';
import { AuthResponseDto } from './dto/auth-response.dto.js';
import { LoginDto } from './dto/login.dto.js';
import { RegisterDto } from './dto/register.dto.js';
import { RefreshTokenGuard } from './guards/refresh-token.guard.js';

@ApiResponse({status: HttpStatus.INTERNAL_SERVER_ERROR, description: 'Unexpected server error.'})
@Controller('auth')
export class AuthController {
    constructor (private readonly authService: AuthService){}

    @Post("/register")
    @HttpCode(HttpStatus.CREATED)
    @ApiOperation({
        summary: 'Register a new customer',
        description: 'Creates an account with the CUSTOMER role and logs the user in by returning an access token and a refresh token.'
    })
    @ApiResponse({status: HttpStatus.CREATED, description: 'Account created. Returns both tokens and the user.', type: AuthResponseDto})
    @ApiResponse({status: HttpStatus.BAD_REQUEST, description: 'The request body is invalid, for example a weak password or an unknown field.'})
    @ApiResponse({status: HttpStatus.CONFLICT, description: 'An account with this email already exists.'})
    async register(@Body() registerDto: RegisterDto): Promise<AuthResponseDto>{
        return await this.authService.register(registerDto)
    }

    @UseGuards(RefreshTokenGuard)
    @Post("/refresh")
    @HttpCode(HttpStatus.OK)
    @ApiBearerAuth('JWT-Refresh')
    @ApiOperation({
        summary: 'Get new tokens',
        description: 'Send the refresh token, not the access token, as the Bearer token. Returns a new access token and a new refresh token. The old refresh token stops working.'
    })
    @ApiResponse({status: HttpStatus.OK, description: 'Tokens refreshed. Returns both new tokens and the user.', type: AuthResponseDto})
    @ApiResponse({status: HttpStatus.UNAUTHORIZED, description: 'The refresh token is missing, invalid, expired or already replaced, or the user no longer exists.'})
    @ApiResponse({status: HttpStatus.CONFLICT, description: 'The user logged out or was removed while the request was being processed.'})
    async refesh(@GetUser('id') userId: string): Promise<AuthResponseDto>{
        return await this.authService.refreshTokens(userId)
    }

    @Post("/login")
    @HttpCode(HttpStatus.OK)
    @ApiOperation({
        summary: 'Log in',
        description: 'Checks the email and password and returns an access token and a refresh token. Any earlier refresh token of this user stops working.'
    })
    @ApiResponse({status: HttpStatus.OK, description: 'Logged in. Returns both tokens and the user.', type: AuthResponseDto})
    @ApiResponse({status: HttpStatus.BAD_REQUEST, description: 'The request body is invalid, for example a malformed email or a missing password.'})
    @ApiResponse({status: HttpStatus.UNAUTHORIZED, description: 'The email or password is wrong.'})
    async login(@Body() loginDto: LoginDto): Promise<AuthResponseDto>{
        return await this.authService.login(loginDto)
    }


    @UseGuards(JwtAuthGuard)
    @Post("/logout")
    @HttpCode(HttpStatus.OK)
    @ApiBearerAuth('JWT-Auth')
    @ApiOperation({
        summary: 'Log out',
        description: 'Deletes the saved refresh token, so no new tokens can be issued until the next login. The current access token keeps working until it expires.'
    })
    @ApiResponse({
        status: HttpStatus.OK,
        description: 'Logged out.',
        schema: {type: 'object', properties: {message: {type: 'string', example: 'Logout Successfully'}}}
    })
    @ApiResponse({status: HttpStatus.UNAUTHORIZED, description: 'The access token is missing, invalid or expired, or the user no longer exists.'})
    async logout(@GetUser('id') userId: string): Promise<{message: string}>{
        if(await this.authService.logout(userId)){
            return {message: "Logout Successfully"};
        }
        
        return {message: "Couldn't logout"};
    }
}
