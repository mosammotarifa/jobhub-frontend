
import { api } from "@/lib/api";
import type {
  CompaniesResponse,
  Company,
  CompanyResponse,
} from "@/types/company.types";

export const getCompanies = () => {
  return api<CompaniesResponse>("/companies");
};

export const getCompanyById = (id: string) => {
  return api<CompanyResponse>(`/companies/${id}`);
};
export interface CreateCompanyData {
  name: string;
  description: string;
  industry: string;
  website: string;
  location: string;
  logo: string;
  coverImage?: string;
}

export const createCompany = (data: CreateCompanyData) => {
  return api<{ success: boolean; message: string; companyId: string }>(
    "/companies",
    {
      method: "POST",
      body: JSON.stringify(data),
    },
  );
};

export const getMyCompany = () => {
  return api<CompanyResponse>("/companies/my-company");
};

/**
 * Fetches the current employer's company, returning `null` if none exists.
 * Falls back to matching `employerId` in `getCompanies()` if `/companies/my-company`
 * fails (e.g. not-found or route mismatch).
 */
export const getOptionalMyCompany = async (
  employerId?: string,
): Promise<Company | null> => {
  try {
    const response = await getMyCompany();
    return response.company ?? null;
  } catch (error) {
    if (employerId) {
      try {
        const list = await getCompanies();
        return (
          list.companies?.find((company) => company.employerId === employerId) ??
          null
        );
      } catch {
        // Fall through to inspect the original error
      }
    }

    const message = error instanceof Error ? error.message.toLowerCase() : "";
    if (message.includes("not found") || message.includes("no company")) {
      return null;
    }

    throw error;
  }
};

export const updateCompany = (
  id: string,
  data: Partial<CreateCompanyData>,
) => {
  return api<{ success: boolean; message: string }>(`/companies/${id}`, {
    method: "PATCH",
    body: JSON.stringify(data),
  });
};

export const deleteCompany = (id: string) => {
  return api<{ success: boolean; message: string }>(`/companies/${id}`, {
    method: "DELETE",
  });
};
