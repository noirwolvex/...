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
  emailSent?: boolean;
  message: string;
};

export type SignInInput = {
  email: string;
  password: string;
};

export type SignUpInput = {
  displayName: string;
  email: string;
  password: string;
  acceptedTerms: true;
};

export type AuthMode = "sign-in" | "sign-up";