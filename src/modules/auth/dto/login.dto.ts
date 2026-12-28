import { IsEmail, IsNotEmpty, IsString } from 'class-validator'


export class LoginDto {
    @IsEmail({}, {message: 'Please provide a valid email address'})
    @IsNotEmpty({message: 'Email is Required'})
    email : string

    @IsString()
    @IsNotEmpty({message: 'Password is Required'})
    password: string


}