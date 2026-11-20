import { Injectable, OnModuleDestroy, OnModuleInit } from '@nestjs/common';
import { PrismaPg } from '@prisma/adapter-pg';
import { PrismaClient } from '../generated/prisma/client.js';

@Injectable()
export class PrismaService extends PrismaClient implements OnModuleInit, OnModuleDestroy {
    constructor(){
        const adapter = new PrismaPg({
                connectionString : process.env.DATABASE_URL
            }
        )

        super( {
            adapter, 
            log: process.env.NODE_ENV === 'development'? ['query', 'error', 'warn'] : ['error']
        } )
    }

    async onModuleInit() {
        await this.$connect();
        console.log("Database connected successfully!");
    }

    async onModuleDestroy() {
        await this.$disconnect();
        console.log("Database disconnected successfully!");

    }


    async cleanDevDatabase(){
        if (process.env.NODE_ENV === 'production'){
            throw new Error('Can not Delete records of production db')
        }

        const models = Reflect.ownKeys(this).filter(
            (key) => typeof key == 'string' && !key.startsWith('_')
        )

        return Promise.all(
            models.map(
                (key) => {
                    if (typeof key === 'string') {
                        const modelKey = key as keyof PrismaService;
                        const dataModel = this[modelKey];

                        if (
                            typeof dataModel === 'object' &&
                            dataModel != null &&
                            'deleteMany' in dataModel &&
                            typeof dataModel.deleteMany === 'function'
                        ){
                            const delgate = dataModel as {
                                deleteMany : () => Promise<unknown>;
                            }
                            return delgate.deleteMany();
                        }
                    }
                }
            )
        );
    }
}
