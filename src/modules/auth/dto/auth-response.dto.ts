import { AuthenticatedUser } from "../types/authenticated-user.type.js";

export class AuthResponseDto {
    accessToken: string;
    refreshToken: string;
    user : AuthenticatedUser

}