import type { RequestHandler } from "express";
import { createHash } from "node:crypto";
import { AppError } from "../utils/app.error.js";

type Bucket = { count: number; resetAt: number };
const buckets = new Map<string, Bucket>();
let requestsSinceCleanup = 0;

export const authRateLimit = (
  label: string,
  options: { windowMs: number; perIp: number; perEmail: number },
): RequestHandler => (req, res, next) => {
  const now = Date.now();
  requestsSinceCleanup += 1;
  if (requestsSinceCleanup >= 500 || buckets.size > 10_000) {
    for (const [key, bucket] of buckets) if (bucket.resetAt <= now) buckets.delete(key);
    requestsSinceCleanup = 0;
  }
  if (buckets.size >= 20_000) {
    res.setHeader("Retry-After", String(Math.ceil(options.windowMs / 1000)));
    next(new AppError("Too many attempts. Please try again later.", 429));
    return;
  }

  const ip = req.ip || req.socket.remoteAddress || "unknown";
  const emailValue = req.body && typeof req.body.email === "string"
    ? req.body.email.trim().toLowerCase()
    : "";
  const checks: Array<[string, number]> = [[`auth:${label}:ip:${ip}`, options.perIp]];
  if (emailValue) {
    const emailHash = createHash("sha256").update(emailValue).digest("hex");
    checks.push([`auth:${label}:email:${emailHash}`, options.perEmail]);
  }

  for (const [key, limit] of checks) {
    let bucket = buckets.get(key);
    if (!bucket || bucket.resetAt <= now) {
      bucket = { count: 0, resetAt: now + options.windowMs };
      buckets.set(key, bucket);
    }
    bucket.count += 1;
    if (bucket.count > limit) {
      res.setHeader("Retry-After", String(Math.max(1, Math.ceil((bucket.resetAt - now) / 1000))));
      next(new AppError("Too many attempts. Please try again later.", 429));
      return;
    }
  }
  next();
};
