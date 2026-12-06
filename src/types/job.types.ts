
export interface Job {
  _id: string;
  title: string;
  description: string;
  categoryId: string;
  categoryName: string;
  location: string;
  jobType: string;
  salary: {
    min: number;
    max: number;
  };
  requirements: string[];
  responsibilities: string[];
  deadline: string;
  employerId: string;
  status: "active" | "inactive";
}

export interface JobsResponse {
  success: boolean;
  totalJobs: number;
  currentPage: number;
  totalPages: number;
  hasPreviousPage: boolean;
  hasNextPage: boolean;
  jobs: Job[];
}
