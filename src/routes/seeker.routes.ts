import { Router } from "express";
import {
  applyForJobController,
  seekerApplicationsController,
  seekerDashboardController,
  withdrawApplicationController,
} from "../controllers/seeker.controller.js";
import { authenticate, requireSeeker } from "../middlewares/auth.middleware.js";

const seekerRouter = Router();

seekerRouter.use(authenticate, requireSeeker);
seekerRouter.get("/dashboard", seekerDashboardController);
seekerRouter.get("/applications", seekerApplicationsController);
seekerRouter.post("/jobs/:jobId/applications", applyForJobController);
seekerRouter.post("/applications/:applicationId/withdraw", withdrawApplicationController);

export default seekerRouter;
