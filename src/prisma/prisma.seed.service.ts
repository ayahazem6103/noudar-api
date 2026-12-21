import { Injectable, OnApplicationBootstrap } from "@nestjs/common";
import { PrismaService } from "./prisma.service.js";

@Injectable()
export class PrismaSeeder implements OnApplicationBootstrap {
    constructor(private prisma: PrismaService) {}

    async OnApplicationBootstrap(): Promise<void>{
        return await this.seed_roles()
    }

    async seed_roles(){
        const ROLES = ['OWNER', 'ADMIN', 'MEMBER', 'CUSTOMER'];
        for(const name of ROLES){
            const role = await this.prisma.role.upsert({
                where: {name},
                update: {},
                create: {name}
            }) 
        };
    }

      async onApplicationBootstrap() {
        await this.seed_roles()
      }
}