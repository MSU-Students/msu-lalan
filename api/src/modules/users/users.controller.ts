import { Body, Controller, Post } from "@nestjs/common";
import { ChangeRoleDto } from "./dto/change-role.dto";
import { UsersService } from "./users.service";

@Controller('user')
export class UserController {
  constructor(private usersService: UsersService) {}

  @Post('change-role')
  async changeRole(@Body() changeroledto: ChangeRoleDto) {
    return this.usersService.changeRole(changeroledto);
  }
}