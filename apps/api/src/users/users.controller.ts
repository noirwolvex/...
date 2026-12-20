import {
  Body,
  Controller,
  Get,
  Put,
  Req,
  UseGuards
} from "@nestjs/common";
import { AccessTokenGuard, type AuthenticatedRequest } from "../auth/access-token.guard";
import { SaveProfileDto } from "./dto/save-profile.dto";
import { UsersService } from "./users.service";

@Controller("users")
@UseGuards(AccessTokenGuard)
export class UsersController {
  constructor(private readonly users: UsersService) {}

  @Get("me")
  getCurrentAccount(@Req() request: AuthenticatedRequest) {
    return this.users.getCurrentAccount(request.authUser!.id);
  }

  @Put("me/profile")
  saveCurrentProfile(
    @Req() request: AuthenticatedRequest,
    @Body() body: SaveProfileDto
  ) {
    return this.users.saveCurrentProfile(request.authUser!.id, body);
  }
}