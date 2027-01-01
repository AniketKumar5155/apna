import { Router } from "express";
import {
  loginController,
  currentSessionController,
  logoutController,
  refreshSessionController,
  resendOtpController,
  signupController,
  verifyOtpController,
} from "../controllers/auth.controller.js";
import { authenticate } from "../middlewares/auth.middleware.js";
import { authRateLimit } from "../middlewares/auth.rate-limit.middleware.js";

const authRouter = Router();

authRouter.post("/login", authRateLimit("login", { windowMs: 15 * 60_000, perIp: 30, perEmail: 10 }), loginController);
authRouter.post("/refresh", refreshSessionController);
authRouter.post("/logout", logoutController);
authRouter.post("/signup", authRateLimit("signup", { windowMs: 60 * 60_000, perIp: 10, perEmail: 5 }), signupController);
authRouter.post("/verify-otp", authRateLimit("verify-otp", { windowMs: 15 * 60_000, perIp: 30, perEmail: 10 }), verifyOtpController);
authRouter.post("/resend-otp", authRateLimit("resend-otp", { windowMs: 60 * 60_000, perIp: 15, perEmail: 5 }), resendOtpController);
authRouter.get("/me", authenticate, currentSessionController);

export default authRouter;
