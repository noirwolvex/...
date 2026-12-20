import { IsEmail, MaxLength } from "class-validator";

/**
 * Starts an email-ownership challenge only.
 * Credentials are accepted by VerifyEmailDto after the user has the code.
 */
export class RegisterDto {
  @IsEmail()
  @MaxLength(254)
  email!: string;
}
