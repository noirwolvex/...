import { Equals, IsEmail, IsString, Length, MaxLength } from "class-validator";

export class RegisterDto {
  @IsString()
  @Length(2, 40)
  displayName!: string;

  @IsEmail()
  @MaxLength(254)
  email!: string;

  @IsString()
  @Length(8, 128)
  password!: string;

  @Equals(true)
  acceptedTerms!: true;
}