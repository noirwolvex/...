import {
  IsIn,
  IsOptional,
  IsString,
  Length,
  Matches,
  MaxLength
} from "class-validator";

export class SaveProfileDto {
  @IsString()
  @Matches(/^[a-zA-Z0-9_]{3,24}$/)
  username!: string;

  @IsString()
  @Length(2, 40)
  displayName!: string;

  @IsOptional()
  @IsString()
  @MaxLength(160)
  bio?: string;

  @IsString()
  @Matches(/^[A-Za-z]{2}$/)
  countryCode!: string;

  @IsString()
  @MaxLength(64)
  city!: string;

  @IsIn(["ar", "en"])
  preferredLanguage!: "ar" | "en";

  @IsIn(["public", "private"])
  accountVisibility!: "public" | "private";
}