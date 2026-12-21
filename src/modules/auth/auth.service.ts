import { ConflictException, Injectable } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { hash } from 'bcrypt';
import { randomBytes } from 'crypto';
import { PrismaService } from '../../prisma/prisma.service.js';
import { AuthResponseDto } from './dto/auth-response.dto.js';
import { RegisterDto } from './dto/register.dto.js';

@Injectable()
export class AuthService {
    private SALT_ROUNDS: number = 15
    constructor (
        private prisma: PrismaService,
        private jwtSerive: JwtService
    ){
        

    }

    async register(registerDto: RegisterDto): Promise<AuthResponseDto> {
        const {email, password, firstName, lastName} = registerDto;
        const existingUser = await this.prisma.user.findUnique({
            where: {email},
        })

        if (existingUser){
            throw new ConflictException('User with this email exists');
        }

        try {
            const hashedPassword = await hash(password, this.SALT_ROUNDS)
            const user = await this.prisma.user.create({
                data: {
                    email,
                    password: hashedPassword,
                    firstName,
                    lastName,
                    role: {
                        connect: { name: 'CUSTOMER' },
                    }
                },
                select: {
                    id: true,
                    email: true,
                    firstName: true,
                    lastName: true,
                    role: false,
                    password: false
                }
            })

            const tokens = await this.generateTokens(
                user.id,
                user.email,
            )

            await this.updateRefreshToken(user.id, tokens.refreshToken);

            return {
                ...tokens,
                user
            }

        } catch (error){
            throw error;
        }
    }


    async generateTokens(
        userId: string, userEmail: string
    ): Promise<{accessToken: string, refreshToken: string}> {
        const payload = {sub: userId,  email: userEmail};
        const refreshId = randomBytes(16).toString('hex');
        const [accessToken, refreshToken] = await Promise.all([
            this.jwtSerive.signAsync(payload, {expiresIn : '15m'}),
            this.jwtSerive.signAsync({...payload, refreshId}, {expiresIn : '7d'}),
        ])

        return {accessToken, refreshToken}
    }


    async updateRefreshToken(userId: string, refreshToken: string): Promise<void>{
        await this.prisma.user.update({
            where: {id: userId},
            data: {refreshToken: refreshToken}
        })
    }
}
