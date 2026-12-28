import { Injectable, UnauthorizedException } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import { PassportStrategy } from "@nestjs/passport";
import { ExtractJwt, Strategy } from "passport-jwt";
import { PrismaService } from "../../../prisma/prisma.service.js";
import { PUBLIC_USER_SELECT } from "../common/constants/user.constants.js";

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy){
    constructor(
        private prisma : PrismaService,
        private configService : ConfigService,
    ){
        super({
            jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
            ignoreExpiration: false,
            secretOrKey: configService.getOrThrow<string>('JWT_SECRET')
        })
    }


    async validate(payload: {sub: string, email:string}){
        const user = await this.prisma.user.findUnique({
            where: {id: payload.sub},
            select: {
                ...PUBLIC_USER_SELECT,
                isDeleted: true
            }
        })

        if (!user || user.isDeleted){
            throw new UnauthorizedException('User was not Found')
        }

        const {isDeleted: _isDeleted, ...publicUser} = user;
        return publicUser
    }
}