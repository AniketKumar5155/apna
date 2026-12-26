import type { RowDataPacket } from "mysql2";
import type {
  ApplicationStatus,
  CompanyStatus,
  EmploymentType,
  JobStatus,
  UserRole,
  WorkMode,
} from "./constant.types.js";
import type {
  ApplicationStatusInput,
  ApplyJobInput,
  CompanyProfileInput,
  CompanyReviewInput,
  CreateAdminInput,
  JobFiltersInput,
  JobInput,
  JobReviewInput,
  UserFiltersInput,
  CandidateSearchInput,
} from "../schema/platform.schema.js";

export type {
  ApplicationStatusInput,
  ApplyJobInput,
  CompanyProfileInput,
  CompanyReviewInput,
  CreateAdminInput,
  JobFiltersInput,
  JobInput,
  JobReviewInput,
  UserFiltersInput,
  CandidateSearchInput,
};

export interface JobRow extends RowDataPacket {
  id: number;
  company_id: number;
  company_name: string;
  company_status: CompanyStatus;
  title: string;
  description: string;
  location: string;
  employment_type: EmploymentType;
  work_mode: WorkMode;
  experience_min: number | string;
  experience_max: number | string | null;
  salary_min: number | string | null;
  salary_max: number | string | null;
  status: JobStatus;
  review_note: string | null;
  created_at: Date;
  published_at: Date | null;
  application_count?: number;
  new_application_count?: number;
}

export interface ApplicationRow extends RowDataPacket {
  id: number;
  job_id: number;
  job_title: string;
  company_name: string;
  seeker_id: number;
  seeker_name: string | null;
  seeker_email: string;
  seeker_qualification: string | null;
  seeker_institution: string | null;
  seeker_resume: string | null;
  status: ApplicationStatus;
  cover_letter: string | null;
  employer_note: string | null;
  applied_at: Date;
  updated_at: Date;
}

export interface CompanyRow extends RowDataPacket {
  id: number;
  name: string;
  website: string | null;
  industry: string | null;
  description: string | null;
  location: string | null;
  status: CompanyStatus;
  review_note: string | null;
  created_at: Date;
  owner_name: string | null;
  owner_email: string;
}

export interface AdminUserRow extends RowDataPacket {
  id: number;
  full_name: string | null;
  email: string;
  role: UserRole;
  is_verified: number;
  is_active: number;
  company_name: string | null;
  created_at: Date;
}

export interface AuditRow extends RowDataPacket {
  id: number;
  actor_name: string | null;
  actor_email: string;
  action: string;
  entity_type: string;
  entity_id: number | null;
  details: string | null;
  created_at: Date;
}

export interface UserIdRow extends RowDataPacket {
  id: number;
  role: UserRole;
  is_active: number;
}

export interface EmployerMembershipRow extends RowDataPacket {
  company_id: number;
  company_name: string;
  company_status: CompanyStatus;
  review_note: string | null;
  website: string | null;
  industry: string | null;
  description: string | null;
  location: string | null;
}

export interface DiscoverableCandidateRow extends RowDataPacket {
  seeker_id: number;
  full_name: string;
  highest_qualification: string;
  institution_name: string;
  academic_score: number | string | null;
  score_type: string | null;
  has_work_experience: number | null;
  experience_company: string | null;
  experience_title: string | null;
}

export interface Pagination {
  page: number;
  pageSize: number;
  total: number;
  totalPages: number;
}

export interface Paginated<T> {
  items: T[];
  pagination: Pagination;
}

export type JobRecord = {
  id: number;
  companyId: number;
  companyName: string;
  companyStatus: CompanyStatus;
  title: string;
  description: string;
  location: string;
  employmentType: EmploymentType;
  workMode: WorkMode;
  experienceMin: number;
  experienceMax: number | null;
  salaryMin: number | null;
  salaryMax: number | null;
  status: JobStatus;
  reviewNote: string | null;
  createdAt: string;
  publishedAt: string | null;
  applicationCount?: number;
  newApplicationCount?: number;
};

export type ApplicationRecord = {
  id: number;
  jobId: number;
  jobTitle: string;
  companyName: string;
  seekerId: number;
  seekerName: string | null;
  seekerEmail: string;
  seekerQualification: string | null;
  seekerInstitution: string | null;
  hasResume: boolean;
  status: ApplicationStatus;
  coverLetter: string | null;
  employerNote: string | null;
  appliedAt: string;
  updatedAt: string;
};

export type CandidateSearchRecord = {
  seekerId: number;
  fullName: string;
  highestQualification: string;
  institutionName: string;
  academicScore: number | null;
  scoreType: string | null;
  hasWorkExperience: boolean;
  experienceCompany: string | null;
  experienceTitle: string | null;
};

export type CompanyRecord = {
  id: number;
  name: string;
  website: string | null;
  industry: string | null;
  description: string | null;
  location: string | null;
  status: CompanyStatus;
  reviewNote: string | null;
  createdAt: string;
  ownerName: string | null;
  ownerEmail: string;
};

export type AdminUserRecord = {
  id: number;
  fullName: string | null;
  email: string;
  role: UserRole;
  isVerified: boolean;
  isActive: boolean;
  companyName: string | null;
  createdAt: string;
};

export type AuditRecord = {
  id: number;
  actorName: string | null;
  actorEmail: string;
  action: string;
  entityType: string;
  entityId: number | null;
  details: string | null;
  createdAt: string;
};

export type JobFilters = JobFiltersInput;
export type JobPayload = JobInput;
