import { Router } from "express";
import {
  closeEmployerJobController,
  createEmployerJobController,
  employerApplicationsController,
  employerDashboardController,
  applicantResumeController,
  employerJobsController,
  updateEmployerApplicationController,
  updateEmployerJobController,
  updateEmployerCompanyController,
} from "../controllers/employer.controller.js";
import { authenticate, requireEmployer } from "../middlewares/auth.middleware.js";

const employerRouter = Router();

employerRouter.use(authenticate, requireEmployer);
employerRouter.get("/dashboard", employerDashboardController);
employerRouter.put("/company", updateEmployerCompanyController);
employerRouter.get("/jobs", employerJobsController);
employerRouter.post("/jobs", createEmployerJobController);
employerRouter.put("/jobs/:jobId", updateEmployerJobController);
employerRouter.post("/jobs/:jobId/close", closeEmployerJobController);
employerRouter.get("/applications", employerApplicationsController);
employerRouter.get("/applications/:applicationId/resume", applicantResumeController);
employerRouter.patch("/applications/:applicationId", updateEmployerApplicationController);

export default employerRouter;
