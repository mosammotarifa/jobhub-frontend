
export interface Company {
  _id: string;
  employerId: string;
  name: string;
  description: string;
  industry: string;
  website: string;
  location: string;
  logo: string;
  coverImage?: string;
}

export interface CompaniesResponse {
  success: boolean;
  totalCompanies: number;
  companies: Company[];
}

export interface CompanyResponse {
  success: boolean;
  company: Company;
}
