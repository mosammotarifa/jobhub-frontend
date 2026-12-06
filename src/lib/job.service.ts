// import { JobsResponse } from "@/types/job.types";

// const API_URL = process.env.NEXT_PUBLIC_API_URL;

// export const getJobs = async (): Promise<JobsResponse> => {
//   const response = await fetch(`${API_URL}/job`, {
//     credentials: "include",
//   });

//   if (!response.ok) {
//     throw new Error("Failed to fetch jobs");
//   }

//   return response.json();
// };
import { api } from "@/lib/api";
import type { Job, JobsResponse } from "@/types/job.types";

export interface JobFilters {
  search?: string;
  categoryId?: string;
  location?: string;
  jobType?: string;
  minSalary?: number;
  maxSalary?: number;
  sortBy?: string;
  page?: number;
  limit?: number;
}

export const getJobs = (filters?: JobFilters): Promise<JobsResponse> => {
  const params = new URLSearchParams();

  if (filters) {
    Object.entries(filters).forEach(([key, value]) => {
      if (value !== undefined && value !== "") {
        params.set(key, String(value));
      }
    });
  }

  const query = params.toString();

  return api<JobsResponse>(`/job${query ? `?${query}` : ""}`);
};

export const getJobById = async (
  id: string,
): Promise<{ success: boolean; job: Job }> => {
  return api<{ success: boolean; job: Job }>(`/job/${id}`);
};
export interface CreateJobData {
  title: string;
  description: string;
  categoryId: string;
  location: string;
  jobType: "full-time" | "part-time" | "remote" | "internship" | "contract";
  salary: {
    min: number;
    max: number;
  };
  requirements: string[];
  responsibilities: string[];
  deadline: string;
}

export const createJob = (data: CreateJobData) => {
  return api<{ success: boolean; message: string }>("/job", {
    method: "POST",
    body: JSON.stringify(data),
  });
};
export interface MyJobsResponse {
  success: boolean;
  totalJobs: number;
  activeJobs: number;
  jobs: Job[];
}

export const getMyJobs = (): Promise<MyJobsResponse> => {
  return api<MyJobsResponse>("/job/my-jobs");
};

/**
 * Fetches jobs owned by the current employer, falling back to filtered
 * paginated listings if `/job/my-jobs` is unavailable or misordered.
 */
export const getEmployerJobs = async (
  employerId?: string,
): Promise<{ jobs: Job[]; activeJobs: number }> => {
  try {
    const response = await getMyJobs();
    return {
      jobs: response.jobs ?? [],
      activeJobs: response.activeJobs ?? 0,
    };
  } catch (error) {
    if (!employerId) {
      throw error;
    }

    const allJobs: Job[] = [];
    let page = 1;
    let hasNextPage = true;

    while (hasNextPage) {
      const response = await getJobs({ page, limit: 100 });
      allJobs.push(...(response.jobs ?? []));
      hasNextPage = Boolean(response.hasNextPage);
      page += 1;
    }

    const employerJobs = allJobs.filter((job) => job.employerId === employerId);

    return {
      jobs: employerJobs,
      activeJobs: employerJobs.filter((job) => job.status === "active").length,
    };
  }
};

export const updateJob = (
  id: string,
  data: Partial<CreateJobData>,
) => {
  return api<{ success: boolean; message: string }>(`/job/${id}`, {
    method: "PATCH",
    body: JSON.stringify(data),
  });
};

export const updateJobStatus = (
  id: string,
  status: "active" | "inactive",
) => {
  return api<{ success: boolean; message: string }>(`/job/${id}`, {
    method: "PATCH",
    body: JSON.stringify({ status }),
  });
};

export const deleteJob = (id: string) => {
  return api<{ success: boolean; message: string }>(`/job/${id}`, {
    method: "DELETE",
  });
};