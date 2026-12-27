export class User {
    id: string;
    email: string;
    firstName: string;
    lastName: string | null;
}


export class AuthResponseDto {
    accessToken: string;
    refreshToken: string;
    user : User

}


export class LoginResponseDto  {
    accessToken: string;
    refreshToken: string;
    user: {
        id: string;
        email: string;
        role?: {
            id: string,
            name: string
        };
        firstName: string;
        lastName: string | null;
    }
}