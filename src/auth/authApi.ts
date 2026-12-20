import type {
  AuthSession,
  CurrentAccountResponse,
  RegistrationPending,
  SaveProfileInput,
  SignInInput,
  SignUpInput
} from "./contracts";

const API_BASE_URL = (process.env.EXPO_PUBLIC_API_URL ?? "").trim().replace(/\/+$/, "");

export class AuthApiError extends Error {
  readonly status: number | undefined;
  readonly code: string | undefined;

  constructor(message: string, status?: number, code?: string) {
    super(message);
    this.name = "AuthApiError";
    this.status = status;
    this.code = code;
  }
}

type ApiErrorBody = {
  message?: unknown;
  error?: unknown;
  code?: unknown;
};

async function send<T>(
  path: string,
  method: "POST" | "GET" | "PUT",
  body?: unknown,
  accessToken?: string
): Promise<T> {
  if (!API_BASE_URL) {
    throw new AuthApiError(
      "خادم الحسابات غير مربوط بعد. أضف عنوان API في ملف البيئة."
    );
  }

  let response: Response;
  try {
    response = await fetch(API_BASE_URL + path, {
      method,
      headers: {
        Accept: "application/json",
        ...(body === undefined ? {} : { "Content-Type": "application/json" }),
        ...(accessToken ? { Authorization: `Bearer ${accessToken}` } : {})
      },
      ...(body === undefined ? {} : { body: JSON.stringify(body) })
    });
  } catch {
    throw new AuthApiError("تعذر الاتصال بالخادم. تحقق من اتصال الإنترنت ثم حاول مجدداً.");
  }

  const payload = (await response.json().catch(() => null)) as ApiErrorBody | null;

  if (!response.ok) {
    const serverMessage =
      typeof payload?.message === "string"
        ? payload.message
        : Array.isArray(payload?.message)
          ? payload.message.join("، ")
          : typeof payload?.error === "string"
            ? payload.error
            : "";

    throw new AuthApiError(
      serverMessage || "لم تكتمل العملية. تحقق من البيانات وحاول مرة أخرى.",
      response.status,
      typeof payload?.code === "string" ? payload.code : undefined
    );
  }

  if (!payload || typeof payload !== "object") {
    throw new AuthApiError("استجابة الخادم غير صالحة. حاول مرة أخرى.");
  }

  return payload as unknown as T;
}

async function postAuthSession(path: string, body: unknown): Promise<AuthSession> {
  const session = await send<Partial<AuthSession>>(path, "POST", body);
  if (
    typeof session.accessToken !== "string" ||
    session.accessToken.length < 16 ||
    typeof session.refreshToken !== "string" ||
    session.refreshToken.length < 16 ||
    !session.user ||
    typeof session.user.id !== "string" ||
    typeof session.user.displayName !== "string" ||
    typeof session.user.email !== "string"
  ) {
    throw new AuthApiError("أعاد الخادم بيانات جلسة غير مكتملة. لم يتم حفظ تسجيل الدخول.");
  }

  return session as AuthSession;
}

export function signIn(input: SignInInput): Promise<AuthSession> {
  return postAuthSession("/v1/auth/login", input);
}

export function signUp(input: SignUpInput): Promise<RegistrationPending> {
  return send<RegistrationPending>("/v1/auth/register", "POST", input);
}

export function verifyEmail(email: string, code: string): Promise<AuthSession> {
  return postAuthSession("/v1/auth/verify-email", { email, code });
}

export function resendVerification(email: string): Promise<{ message: string }> {
  return send<{ message: string }>("/v1/auth/resend-verification", "POST", { email });
}

export function refreshSession(refreshToken: string): Promise<AuthSession> {
  return postAuthSession("/v1/auth/refresh", { refreshToken });
}

export async function revokeSession(refreshToken: string): Promise<void> {
  await send<{ success: boolean }>("/v1/auth/logout", "POST", { refreshToken });
}

export function getCurrentAccount(accessToken: string): Promise<CurrentAccountResponse> {
  return send<CurrentAccountResponse>("/v1/users/me", "GET", undefined, accessToken);
}

export function saveCurrentProfile(
  accessToken: string,
  input: SaveProfileInput
): Promise<CurrentAccountResponse> {
  return send<CurrentAccountResponse>(
    "/v1/users/me/profile",
    "PUT",
    input,
    accessToken
  );
}