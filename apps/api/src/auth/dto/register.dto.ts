import {
  Equals,
  IsBoolean,
  IsEmail,
  IsString,
  Length,
  MaxLength
} from "class-validator";

/**
 * Email verification is postponed. Registration validates the email format
 * but does not send a challenge or require mailbox ownership.
 */
export class RegisterDto {
  @IsEmail()
  @MaxLength(254)
  email!: string;

  @IsString()
  @Length(2, 40)
  displayName!: string;

  @IsString()
  @Length(8, 128)
  password!: string;

  @IsBoolean()
  @Equals(true)
  acceptedTerms!: boolean;
}
