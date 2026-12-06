
import { api } from "@/lib/api";
import type { Job } from "@/types/job.types";

interface SavedJobsResponse {
  success: boolean;
  totalSavedJobs: number;
  savedJobs: Job[];
}

interface SavedJobResponse {
  success: boolean;
  message: string;
}

export const saveJob = (jobId: string) => {
  return api<SavedJobResponse>("/saved-jobs", {
    method: "POST",
    body: JSON.stringify({ jobId }),
  });
};

export const getSavedJobs = () => {
  return api<SavedJobsResponse>("/saved-jobs");
};

export const removeSavedJob = (jobId: string) => {
  return api<SavedJobResponse>(`/saved-jobs/${jobId}`, {
    method: "DELETE",
  });
};
