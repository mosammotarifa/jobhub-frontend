import { api } from "@/lib/api";

export interface MyApplicationsResponse {
  success: boolean;
  totalApplications: number;
  applications: {
    _id: string;
    resume: string;
    coverLetter: string;
    applicantId: string;
    jobId: string;
    status: string;
    createdAt: string;
    [key: string]: unknown;
  }[];
}

export const getMyApplications = async (): Promise<MyApplicationsResponse> => {
  return api<MyApplicationsResponse>("/application/my-applications");
};

export interface CreateApplicationData {
  jobId: string;
  resume: string;
  coverLetter: string;
}

export interface CreateApplicationResponse {
  success: boolean;
  message: string;
  applicationId: string;
}

export const createApplication = async (
  applicationData: CreateApplicationData,
): Promise<CreateApplicationResponse> => {
  return api<CreateApplicationResponse>("/application", {
    method: "POST",
    body: JSON.stringify(applicationData),
  });
};
export interface JobApplicationsResponse {
  success: boolean;
  totalApplications: number;
  applications: MyApplicationsResponse["applications"];
}

export const getJobApplications = async (
  jobId: string,
): Promise<JobApplicationsResponse> => {
  return api<JobApplicationsResponse>(`/application/job/${jobId}`);
};
export interface ApplicantProfile {
  id: string;
  name: string;
  email: string;
  phone: string | null;
  image: string | null;
  createdAt?: string;
}

export const getApplicantProfiles = async (
  applicantIds: string[],
): Promise<Record<string, ApplicantProfile>> => {
  if (applicantIds.length === 0) return {};

  const response = await fetch("/api/employer/applicants", {
    method: "POST",
    credentials: "include",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ applicantIds }),
  });

  if (!response.ok) {
    return {};
  }

  const data = (await response.json()) as {
    success: boolean;
    applicants?: Record<string, ApplicantProfile>;
  };

  return data.applicants ?? {};
};

export interface UpdateApplicationStatusData {
  status: "reviewing" | "accepted" | "rejected";
}

export interface UpdateApplicationStatusResponse {
  success: boolean;
  message: string;
}

export const updateApplicationStatus = async (
  applicationId: string,
  data: UpdateApplicationStatusData,
): Promise<UpdateApplicationStatusResponse> => {
  return api<UpdateApplicationStatusResponse>(
    `/application/${applicationId}/status`,
    {
      method: "PATCH",
      body: JSON.stringify(data),
    },
  );
};
