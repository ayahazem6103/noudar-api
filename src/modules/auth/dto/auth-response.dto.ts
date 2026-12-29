import { ApiProperty } from "@nestjs/swagger";
import { UserResponseDto } from "./user-response.dto.js";

export class AuthResponseDto {
    @ApiProperty({description: 'Short-lived JWT, sent as the Bearer token on protected endpoints', example: 'eyJhbGciOiJIUzI1NiIs...'})
    accessToken: string;

    @ApiProperty({description: 'Long-lived JWT, only used on /auth/refresh to get new tokens', example: 'eyJhbGciOiJIUzI1NiIs...'})
    refreshToken: string;

    @ApiProperty({description: 'The logged-in user', type: () => UserResponseDto})
    user : UserResponseDto

}
