import { ConflictException, Injectable, UnauthorizedException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import { compare, hash } from 'bcrypt';
import { randomBytes } from 'crypto';
import { PrismaService } from '../../prisma/prisma.service.js';
import { PUBLIC_USER_SELECT } from './common/constants/user.constants.js';
import { hashToken } from './common/utils/hash-token.util.js';
import { AuthResponseDto } from './dto/auth-response.dto.js';
import { LoginDto } from './dto/login.dto.js';
import { RegisterDto } from './dto/register.dto.js';

@Injectable()
export class AuthService {
    private SALT_ROUNDS: number = 12
    constructor (
        private prisma: PrismaService,
        private jwtSerive: JwtService,
        private configService: ConfigService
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
                select: PUBLIC_USER_SELECT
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

    
    async login(loginDto: LoginDto): Promise<AuthResponseDto>{
        const {email, password} = loginDto;
        const user = await this.prisma.user.findUnique({
                where: {email},
                select: {
                    ...PUBLIC_USER_SELECT,
                    password: true,
                    isDeleted: true
                }
        })
        if (!user || !await compare(password, user.password) || user.isDeleted) {
            throw new UnauthorizedException('Invalid email or password');
        }

        const tokens = await this.generateTokens(user.id, user.email);
        await this.updateRefreshToken(user.id, tokens.refreshToken);
       
        const {password: _password, isDeleted: _isDeleted, ...publicUser} = user;
        return {
            ...tokens,
            user: publicUser
        }


    }

    async logout(userId: string): Promise<boolean>{
        await this.prisma.user.update({
            where: {id: userId},
            data: {refreshToken: null}
        })
        return true
    }

    async refreshTokens(userId: string): Promise<AuthResponseDto>{
        const user = await this.prisma.user.findUnique({
            where: {id: userId},
            select: {
                ...PUBLIC_USER_SELECT,
                refreshToken: true
            }
        })

        if (!user || !user.refreshToken){
            throw new ConflictException('User not found');
        }
        const tokens = await this.generateTokens(user.id, user.email)

        await this.updateRefreshToken(user.id, tokens.refreshToken)

        const {refreshToken: _refreshToken, ...publicUser} = user;
        return {
            ...tokens,
            user: publicUser
        }
    }

    async generateTokens(
        userId: string, userEmail: string
    ): Promise<{accessToken: string, refreshToken: string}> {
        const payload = {sub: userId,  email: userEmail};
        const refreshId = randomBytes(16).toString('hex');
        const [accessToken, refreshToken] = await Promise.all([
            this.jwtSerive.signAsync(payload, {expiresIn : '15m'}),
            this.jwtSerive.signAsync(
                {...payload, refreshId}, 
                {expiresIn : '7d', secret: this.configService.getOrThrow('JWT_REFRESH_SECRET')}
            ),
        ])

        return {accessToken, refreshToken}
    }


    async updateRefreshToken(userId: string, refreshToken: string): Promise<void>{
        const hashedRefreshToken = hashToken(refreshToken);
        await this.prisma.user.update({
            where: {id: userId},
            data: {refreshToken: hashedRefreshToken}
        })
    }

    
}
