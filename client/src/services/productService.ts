import axios from "axios";

import type {
  Product,
  ProductApiResponse,
  ProductListResponse,
  ProductFilters,
} from "../types/product";

const API_URL = import.meta.env.VITE_API_URL;

export const getProducts = async (): Promise<Product[]> => {
  const response = await axios.get<ProductApiResponse>(
    `${API_URL}/products`
  );

  return response.data.products;
};

export const getProductsWithFilters = async (
  filters: ProductFilters
): Promise<ProductListResponse> => {
  const response = await axios.get<ProductListResponse>(
    `${API_URL}/products`,
    {
      params: filters,
    }
  );

  return response.data;
};


export const getProductById = async (id: string): Promise<Product> => {
  const response = await axios.get<{ success: boolean; product: Product }>(
    `${API_URL}/products/${id}`
  );

  return response.data.product;
};