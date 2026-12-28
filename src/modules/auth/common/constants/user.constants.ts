import type { Prisma } from "../../../../generated/prisma/client.js";


// The only user fields that may be sent to the client.
export const PUBLIC_USER_SELECT = {
    id: true,
    email: true,
    firstName: true,
    lastName: true,
    role: {select: {id: true, name: true}}
} satisfies Prisma.UserSelect;
