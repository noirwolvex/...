export type AuthUser = {
  id: string;
  displayName: string;
  email: string;
  avatarUrl?: string | null;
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