const configuredPocketBaseUrl = process.env.EXPO_PUBLIC_POCKETBASE_URL?.replace(/\/$/, "");

function getPocketBaseUrl(): string {
  if (configuredPocketBaseUrl) return configuredPocketBaseUrl;
  if (process.env.NODE_ENV === "production" && typeof window !== "undefined") {
    return window.location.origin;
  }
  return "http://127.0.0.1:8090";
}

export const usesEmailOtp = true;

type PocketBaseError = {
  message?: string;
  data?: Record<string, { message?: string }>;
};

async function pocketBasePost<T>(path: string, body: Record<string, string>): Promise<T> {
  const response = await fetch(`${getPocketBaseUrl()}${path}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body)
  });

  const payload = await response.json() as T & PocketBaseError;
  if (!response.ok) {
    const fieldMessage = Object.values(payload.data ?? {}).find((entry) => entry.message)?.message;
    throw new Error(fieldMessage ?? payload.message ?? `Email verification failed (${response.status})`);
  }
  return payload;
}

export async function requestEmailCode(email: string): Promise<string> {
  const result = await pocketBasePost<{ otpId?: string }>("/api/collections/users/request-otp", { email });
  if (!result.otpId) throw new Error("The authentication service did not return an OTP request ID.");
  return result.otpId;
}

export async function verifyEmailCode(otpId: string, code: string): Promise<{ expiresAt: number }> {
  const result = await pocketBasePost<{ token?: string; record?: { email?: string } }>(
    "/api/collections/users/auth-with-otp",
    { otpId, password: code }
  );
  if (!result.token || !result.record?.email) throw new Error("PocketBase did not return an authenticated user session.");

  // The users collection configures one-hour auth tokens; no token or email is persisted in browser storage.
  return { expiresAt: Date.now() + 60 * 60 * 1_000 };
}
