export type AuthUser = {
  id: string;
  displayName: string;
  email: string;
  avatarUrl?: string | null;
};

export type UserProfile = {
  username: string;
  bio: string;
  avatarUrl: string | null;
  countryCode: string;
  city: string;
  preferredLanguage: "ar" | "en";
  accountVisibility: "public" | "private";
  onboardingCompleted: boolean;
};

export type CurrentAccountResponse = {
  user: AuthUser;
  profile: UserProfile | null;
};

export type SaveProfileInput = {
  username: string;
  displayName: string;
  bio: string;
  countryCode: string;
  city: string;
  preferredLanguage: "ar" | "en";
  accountVisibility: "public" | "private";
};

export type AuthSession = {
  accessToken: string;
  refreshToken: string;
  user: AuthUser;
};

export type RegistrationPending = {
  verificationRequired: true;
  email: string;
  message: string;
};

export type SignInInput = {
  email: string;
  password: string;
};

/** Registration sends only the mailbox address. Credentials stay on-device
 * until the user submits the one-time code to complete verification.
 */
export type SignUpInput = {
  email: string;
};

export type VerifyEmailInput = {
  email: string;
  code: string;
  displayName: string;
  password: string;
  acceptedTerms: true;
};

export type AuthMode = "sign-in" | "sign-up";
