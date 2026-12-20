import { IsString, Length, MaxLength } from "class-validator";

export class RefreshDto {
  @IsString()
  @Length(32, 128)
  @MaxLength(128)
  refreshToken!: string;
}