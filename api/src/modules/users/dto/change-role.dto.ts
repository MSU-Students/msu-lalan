import { ApiProperty } from "@nestjs/swagger";
import { UserRole } from "../entities/user.entity";

export class ChangeRoleDto{
    @ApiProperty({ example: 'guest@example.com' })
    email: string;

    @ApiProperty({ enum: UserRole, example: UserRole.GUEST })
    role: UserRole;
}