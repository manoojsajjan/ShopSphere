
export interface Product {
  _id: string;
  name: string;
  description: string;
  price: number;
  originalPrice: number;
  category: string;
  brand: string;
  images: string[];
  stock: number;
  rating: number;
  isFeatured: boolean;
  status: "active" | "draft";
}

export interface ProductApiResponse {
  success: boolean;
  count: number;
  products: Product[];
}

export interface ProductListResponse {
  success: boolean;
  products: Product[];
  pagination: {
    totalProducts: number;
    currentPage: number;
    totalPages: number;
    limit: number;
  };
}

export interface ProductFilters {
  search: string;
  category: string;
  minPrice: string;
  maxPrice: string;
  sort: string;
  page: number;
  limit: number;
}
