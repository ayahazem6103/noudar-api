export interface AuthenticatedUser {
    id: string;
    email: string;
    firstName: string;
    lastName: string | null;
    role: {
        id: string;
        name: string;
    };
    
}