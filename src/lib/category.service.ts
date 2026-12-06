import { api } from "./api";

export interface Category {
  _id: string;
  name: string;
}

interface CategoriesResponse {
  success: boolean;
  categories: Category[];
}

export const getCategories = () => {
  return api<CategoriesResponse>("/categories");
};

export const createCategory = (name: string) => {
  return api<{ success: boolean; message: string; category?: Category }>(
    "/categories",
    {
      method: "POST",
      body: JSON.stringify({ name }),
    },
  );
};

export const updateCategory = (id: string, name: string) => {
  return api<{ success: boolean; message: string; category?: Category }>(
    `/categories/${id}`,
    {
      method: "PATCH",
      body: JSON.stringify({ name }),
    },
  );
};

export const deleteCategory = (id: string) => {
  return api<{ success: boolean; message: string }>(`/categories/${id}`, {
    method: "DELETE",
  });
};
