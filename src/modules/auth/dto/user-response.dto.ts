import { ApiProperty } from "@nestjs/swagger";

export class RoleResponseDto {
    @ApiProperty({description: 'Role ID', format: 'uuid', example: '3f2b8c1e-7a4d-4c2b-9f10-5d6e7f8a9b0c'})
    id: string;

    @ApiProperty({description: 'Role name', example: 'CUSTOMER'})
    name: string;
}

export class UserResponseDto {
    @ApiProperty({description: 'User ID', format: 'uuid', example: '3f2b8c1e-7a4d-4c2b-9f10-5d6e7f8a9b0c'})
    id: string;

    @ApiProperty({description: 'Email address', example: 'sara@example.com'})
    email: string;

    @ApiProperty({description: 'First name', example: 'Sara'})
    firstName: string;

    @ApiProperty({description: 'Last name, or null if not set', type: String, nullable: true, example: 'Ali'})
    lastName: string | null;

    @ApiProperty({description: 'Role of the user', type: () => RoleResponseDto})
    role: RoleResponseDto;
}
