import { Transform } from "class-transformer";
import {
  Equals,
  IsEmail,
  IsString,
  Length,
  Matches,
  MaxLength
} from "class-validator";

export class VerifyEmailDto {
  @IsEmail()
  @MaxLength(254)
  email!: string;

  @IsString()
  @Matches(/^\d{6}$/)
  code!: string;

  @Transform(({ value }) => typeof value === "string" ? value.trim() : value)
  @IsString()
  @Length(2, 40)
  @Matches(/\S/)
  displayName!: string;

  @IsString()
  @Length(8, 128)
  password!: string;

  @Equals(true)
  acceptedTerms!: true;
}
