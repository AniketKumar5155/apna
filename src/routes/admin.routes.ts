import { Router } from "express";
import {
  adminActivityController,
  adminApplicationsController,
  adminCompaniesController,
  adminCompanyReviewController,
  adminJobReviewController,
  adminJobsController,
  adminOverviewController,
  adminUserStatusController,
  adminUsersController,
  createAdminController,
} from "../controllers/admin.controller.js";
import {
  authenticate,
  requireAdmin,
  requireSuperadmin,
} from "../middlewares/auth.middleware.js";

const adminRouter = Router();

adminRouter.use(authenticate, requireAdmin);
adminRouter.get("/dashboard", adminOverviewController);
adminRouter.get("/users", adminUsersController);
adminRouter.patch("/users/:userId/status", adminUserStatusController);
adminRouter.get("/companies", adminCompaniesController);
adminRouter.patch("/companies/:companyId/review", adminCompanyReviewController);
adminRouter.get("/jobs", adminJobsController);
adminRouter.patch("/jobs/:jobId/review", adminJobReviewController);
adminRouter.get("/applications", adminApplicationsController);
adminRouter.get("/activity", adminActivityController);
adminRouter.post("/admins", requireSuperadmin, createAdminController);

export default adminRouter;
