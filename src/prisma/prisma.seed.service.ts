import { Injectable } from "@nestjs/common";
import { PrismaService } from "./prisma.service.js";


@Injectable()
export class PrismaSeed {
    constructor(private prisma: PrismaService) {}

    async OnApplicationBootstrap(): Promise<void>{
        return await this.seed_roles()
    }

    async seed_roles(){
        const ROLES = ['OWNER', 'ADMIN', 'MEMBER'];
        for(const name in ROLES){
            const role = await this.prisma.role.upsert({
                where: {name},
                update: {},
                create: {name}
            }) 
        };
    }
}