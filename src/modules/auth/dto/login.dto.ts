import { ApiProperty } from '@nestjs/swagger';
import { IsEmail, IsNotEmpty, IsString } from 'class-validator'


export class LoginDto {
    @ApiProperty({description: 'Email address of the account', example: 'sara@example.com'})
    @IsEmail({}, {message: 'Please provide a valid email address'})
    @IsNotEmpty({message: 'Email is Required'})
    email : string

    @ApiProperty({description: 'Password of the account', example: 'Passw0rd!'})
    @IsString()
    @IsNotEmpty({message: 'Password is Required'})
    password: string


}