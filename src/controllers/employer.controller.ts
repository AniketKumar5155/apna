import type { Request, Response } from "express";
import {
  applicationIdParamsSchema,
  applicationStatusSchema,
  companyProfileSchema,
  employerApplicationFiltersSchema,
  jobIdParamsSchema,
  jobInputSchema,
} from "../schema/platform.schema.js";
import {
  closeEmployerJob,
  getEmployerDashboard,
  getApplicantResume,
  listEmployerApplications,
  listEmployerJobs,
  saveEmployerJob,
  updateEmployerCompany,
  updateEmployerApplication,
} from "../services/employer/employer.service.js";
import { parseInput } from "../utils/utils.validate.js";

export const employerDashboardController = async (_req: Request, res: Response) => {
  res.status(200).json(await getEmployerDashboard(res.locals.authUser.userId));
};

export const updateEmployerCompanyController = async (req: Request, res: Response) => {
  const input = parseInput(companyProfileSchema, req.body);
  res.status(200).json(await updateEmployerCompany(res.locals.authUser.userId, input));
};

export const employerJobsController = async (_req: Request, res: Response) => {
  res.status(200).json(await listEmployerJobs(res.locals.authUser.userId));
};

export const createEmployerJobController = async (req: Request, res: Response) => {
  const input = parseInput(jobInputSchema, req.body);
  res.status(201).json(await saveEmployerJob(res.locals.authUser.userId, input));
};

export const updateEmployerJobController = async (req: Request, res: Response) => {
  const { jobId } = parseInput(jobIdParamsSchema, req.params);
  const input = parseInput(jobInputSchema, req.body);
  res.status(200).json(await saveEmployerJob(res.locals.authUser.userId, input, jobId));
};

export const closeEmployerJobController = async (req: Request, res: Response) => {
  const { jobId } = parseInput(jobIdParamsSchema, req.params);
  res.status(200).json(await closeEmployerJob(res.locals.authUser.userId, jobId));
};

export const employerApplicationsController = async (req: Request, res: Response) => {
  const { status } = parseInput(employerApplicationFiltersSchema, req.query);
  res.status(200).json(
    await listEmployerApplications(
      res.locals.authUser.userId,
      status,
    ),
  );
};

export const updateEmployerApplicationController = async (req: Request, res: Response) => {
  const { applicationId } = parseInput(applicationIdParamsSchema, req.params);
  const input = parseInput(applicationStatusSchema, req.body);
  res.status(200).json(
    await updateEmployerApplication(res.locals.authUser.userId, applicationId, input),
  );
};

export const applicantResumeController = async (req: Request, res: Response) => {
  const { applicationId } = parseInput(applicationIdParamsSchema, req.params);
  const resume = await getApplicantResume(res.locals.authUser.userId, applicationId);
  res.setHeader("Content-Type", "application/pdf");
  res.setHeader("Content-Disposition", `attachment; filename="applicant-${applicationId}-resume.pdf"`);
  res.status(200).send(resume);
};
