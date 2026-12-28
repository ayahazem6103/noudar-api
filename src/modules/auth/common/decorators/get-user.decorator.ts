import { createParamDecorator, ExecutionContext } from "@nestjs/common";
import { AuthenticatedUser } from "../../types/authenticated-user.type.js";

export const GetUser = createParamDecorator(
    (key: keyof AuthenticatedUser | undefined, ctx: ExecutionContext) => {
        const request = ctx.switchToHttp().getRequest();
        const user: AuthenticatedUser = request.user;

        return key? user[key] : user;
    }
)
