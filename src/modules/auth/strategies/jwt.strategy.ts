import { Injectable, UnauthorizedException } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import { PassportStrategy } from "@nestjs/passport";
import { ExtractJwt, Strategy } from "passport-jwt";
import { PrismaService } from "../../../prisma/prisma.service.js";

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy){
    constructor(
        private prisma : PrismaService,
        private configService : ConfigService,
    ){
        super({
            jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
            ignoreExpiration: false,
            secretOrKey: configService.get<string>('JWT_SECRET') || "defaultsecret2026"
        })
    }


    async validate(payload: {sub: string, email:string}){
        const user = this.prisma.user.findUnique({
            where: {id: payload.sub},
            select: {
                id: true,
                email: true,
                firstName: true,
                lastName: true,
                role: true,
                password: false

            }
        })

        if (!user){
            throw new UnauthorizedException('User was not Found')
        }

        return user
    }
}