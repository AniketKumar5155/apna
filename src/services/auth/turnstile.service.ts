import { AppError } from "../../utils/app.error.js";

type TurnstileResponse = { success?: boolean; hostname?: string; "error-codes"?: string[] };

export const verifySignupCaptcha = async (token: string | undefined, remoteIp?: string) => {
  const secret = process.env.TURNSTILE_SECRET_KEY?.trim();
  if (!secret) {
    if (process.env.NODE_ENV === "production") {
      throw new AppError("Signup verification is not configured yet", 503);
    }
    return;
  }
  if (!token) throw new AppError("Complete the anti-bot check before signing up", 400);

  const body = new URLSearchParams({ secret, response: token });
  if (remoteIp) body.set("remoteip", remoteIp);
  let response: Response;
  try {
    response = await fetch("https://challenges.cloudflare.com/turnstile/v0/siteverify", {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body,
      signal: AbortSignal.timeout(5000),
    });
  } catch {
    throw new AppError("Signup verification is temporarily unavailable. Please try again.", 503);
  }
  if (!response.ok) throw new AppError("Signup verification is temporarily unavailable. Please try again.", 503);
  let result: TurnstileResponse;
  try { result = await response.json() as TurnstileResponse; }
  catch { throw new AppError("Signup verification is temporarily unavailable. Please try again.", 503); }
  const expectedHostname = process.env.TURNSTILE_HOSTNAME?.trim().toLowerCase();
  if (!result.success || (expectedHostname && result.hostname?.toLowerCase() !== expectedHostname)) {
    throw new AppError("The anti-bot check expired or could not be verified. Please try again.", 400);
  }
};
