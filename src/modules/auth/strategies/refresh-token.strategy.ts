import { Injectable, UnauthorizedException } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import { PassportStrategy } from "@nestjs/passport";
import { Request } from "express";
import { ExtractJwt, Strategy } from "passport-jwt";
import { PrismaService } from "../../../prisma/prisma.service.js";
import { PUBLIC_USER_SELECT } from "../common/constants/user.constants.js";
import { hashToken } from "../common/utils/hash-token.util.js";
import { AuthenticatedUser } from "../types/authenticated-user.type.js";


@Injectable()
export class RefreshTokenStrategy extends PassportStrategy(Strategy, 'jwt-refresh'){
    constructor (
        private prisma: PrismaService,
        private configService: ConfigService
    ) {
        super({
            jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
            ignoreExpiration: false,
            secretOrKey: configService.getOrThrow<string>('JWT_REFRESH_SECRET'),
            passReqToCallback: true,
        })
    }

    async validate(
        request: Request, payload: {sub: string, email: string}
    ): Promise<AuthenticatedUser>{
        const authHeader = request.headers.authorization;

        if (!authHeader){
            throw new UnauthorizedException('Refresh Token not Provided');
        }

        const refreshToken = authHeader.replace('Bearer', '').trim();
        if (!refreshToken){
            throw new UnauthorizedException('Refresh Token not Provided');
        }


        const user = await this.prisma.user.findUnique({
            where: {id: payload.sub},
            select: {
                ...PUBLIC_USER_SELECT,
                refreshToken: true,
                isDeleted: true
            }
        })

        if (!user || !user.refreshToken || user.isDeleted){
            throw new UnauthorizedException('User not found');
        }

        const compareRefreshToken = hashToken(refreshToken) ===  user.refreshToken;
        

        if (!compareRefreshToken){
            throw new UnauthorizedException('Invalid Refresh Token');
        }

        const {refreshToken: _refreshToken, isDeleted: _isDeleted, ...publicUser} = user;
        return publicUser
    }
}