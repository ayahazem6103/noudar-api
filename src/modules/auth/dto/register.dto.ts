import { IsByteLength, IsEmail, IsNotEmpty, IsString, Matches, MinLength } from "class-validator";

export class RegisterDto {
    @IsEmail({}, {message: 'Please provide a valid email address'})
    @IsNotEmpty({message: 'Email is Required'})
    email: string

    @IsString()
    @IsNotEmpty({message: 'Password is Required'})
    @MinLength(8, {message: 'Password must at least have 8 charcters'})
    @Matches(/(?=.*[a-z])/, {
        message: 'Password must at least have one lowercase charcter'
    })
    @Matches(/(?=.*[A-Z])/, {
        message: 'Password must at least have one uppercase charcter'
    })
    @Matches(/^(?=.*\d)/, {
        message: 'Password must at least have one digit'
    })
    @Matches(/(?=.*[^A-Za-z0-9\s])/, {
        message: 'Password must at least have one special charcter'
    })
    @Matches(/^\S+$/, {
        message: 'Password must never have any whitespaces'
    })
    @IsByteLength(0, 72, {message: 'Password is too long'})
    password: string

    @IsString()
    @IsNotEmpty({message: "Please provide a First Name"})
    firstName: string

    @IsString()
    @IsNotEmpty({message: "Please provide a Last Name"})
    lastName: string
}