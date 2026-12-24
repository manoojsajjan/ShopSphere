
import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import {
  Search,
  SlidersHorizontal,
  Loader2,
  PackageSearch,
  X,
} from "lucide-react";

import {
  getProducts,
  getProductsWithFilters,
} from "../services/productService";

import type {
  Product,
  ProductFilters,
  ProductListResponse,
} from "../types/product";

import ProductCard from "../components/ProductCard";

const initialFilters: ProductFilters = {
  search: "",
  category: "",
  minPrice: "",
  maxPrice: "",
  sort: "newest",
  page: 1,
  limit: 8,
};

const ProductsPage = () => {
  const [searchParams] = useSearchParams();

  const [filters, setFilters] = useState<ProductFilters>({
    ...initialFilters,
    search: searchParams.get("search") || "",
    category: searchParams.get("category") || "",
  });

  const [result, setResult] = useState<ProductListResponse | null>(null);
  const [categories, setCategories] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Load available category names from existing products
  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const products: Product[] = await getProducts();

        const uniqueCategories = [
          ...new Set(
            products
              .map((product) => product.category?.trim())
              .filter((category): category is string => Boolean(category))
          ),
        ];

        setCategories(uniqueCategories.sort());
      } catch (err) {
        console.error("Failed to load categories:", err);
      }
    };

    fetchCategories();
  }, []);

  // Keep URL category and search synchronized with filters
  useEffect(() => {
    setFilters((previous) => ({
      ...previous,
      search: searchParams.get("search") || "",
      category: searchParams.get("category") || "",
      page: 1,
    }));
  }, [searchParams]);

  // Fetch products whenever a filter or page changes
  useEffect(() => {
    let cancelled = false;

    const fetchProducts = async () => {
      try {
        setLoading(true);
        setError("");

        const data = await getProductsWithFilters(filters);

        if (!cancelled) {
          setResult(data);
        }
      } catch (err) {
        console.error("Failed to fetch products:", err);

        if (!cancelled) {
          setError("Unable to load products. Please try again.");
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    };

    fetchProducts();

    return () => {
      cancelled = true;
    };
  }, [filters]);

  const updateFilter = (
    name: keyof ProductFilters,
    value: string | number
  ) => {
    setFilters((previous) => ({
      ...previous,
      [name]: value,
      page: 1,
    }));
  };

  const clearFilters = () => {
    setFilters(initialFilters);
  };

  const products = result?.products || [];
  const pagination = result?.pagination;

  return (
    <main className="min-h-screen bg-gray-50">

      {/* Page Header */}
      <section className="bg-gray-950 px-5 py-14 text-white md:py-20">
        <div className="mx-auto max-w-7xl">
          <p className="font-semibold uppercase tracking-widest text-orange-400">
            ShopSphere Collection
          </p>

          <h1 className="mt-3 text-4xl font-extrabold md:text-5xl">
            Explore Our <span className="text-orange-500">Products</span>
          </h1>

          <p className="mt-4 max-w-xl leading-7 text-gray-300">
            Discover products from different categories and find
            everything you need in one place.
          </p>
        </div>
      </section>

      {/* Main Content */}
      <section className="mx-auto max-w-7xl px-5 py-12">

        {/* Search and Sorting */}
        <div className="mb-8 flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div>
            <h2 className="text-2xl font-bold text-gray-900">
              All Products
            </h2>

            <p className="mt-1 text-sm text-gray-500">
              {pagination
                ? `${pagination.totalProducts} products found`
                : "Browse our collection"}
            </p>
          </div>

          <div className="flex flex-col gap-3 sm:flex-row">
            <div className="relative">
              <Search
                size={18}
                className="absolute left-4 top-3.5 text-gray-400"
              />

              <input
                type="search"
                value={filters.search}
                onChange={(e) => updateFilter("search", e.target.value)}
                placeholder="Search products..."
                className="w-full rounded-xl border border-gray-200 bg-white py-3 pl-11 pr-4 text-sm outline-none focus:border-orange-500 sm:w-64"
              />
            </div>

            <select
              value={filters.sort}
              onChange={(e) => updateFilter("sort", e.target.value)}
              className="rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm outline-none focus:border-orange-500"
            >
              <option value="newest">Newest First</option>
              <option value="price_asc">Price: Low to High</option>
              <option value="price_desc">Price: High to Low</option>
              <option value="rating">Top Rated</option>
            </select>
          </div>
        </div>

        <div className="grid gap-8 lg:grid-cols-[250px_1fr]">

          {/* Filters Sidebar */}
          <aside className="h-fit rounded-2xl border border-gray-100 bg-white p-6 shadow-sm">
            <div className="mb-6 flex items-center justify-between">
              <h3 className="flex items-center gap-2 text-lg font-bold text-gray-900">
                <SlidersHorizontal size={19} />
                Filters
              </h3>

              <button
                onClick={clearFilters}
                className="text-sm font-semibold text-orange-500 hover:text-orange-600"
              >
                Clear all
              </button>
            </div>

            {/* Category Filter */}
            <div className="border-b border-gray-100 pb-6">
              <label className="mb-3 block text-sm font-semibold text-gray-800">
                Product Category
              </label>

              <select
                value={filters.category}
                onChange={(e) => updateFilter("category", e.target.value)}
                className="w-full rounded-xl border border-gray-200 bg-white px-3 py-3 text-sm outline-none focus:border-orange-500"
              >
                <option value="">All Categories</option>

                {filters.category &&
                  !categories.includes(filters.category) && (
                    <option value={filters.category}>
                      {filters.category}
                    </option>
                  )}

                {categories.map((category) => (
                  <option key={category} value={category}>
                    {category}
                  </option>
                ))}
              </select>
            </div>

            {/* Price Filter */}
            <div className="pt-6">
              <h3 className="mb-4 text-sm font-semibold text-gray-800">
                Price Range
              </h3>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="mb-2 block text-xs text-gray-500">
                    Minimum (₹)
                  </label>

                  <input
                    type="number"
                    min="0"
                    value={filters.minPrice}
                    onChange={(e) =>
                      updateFilter("minPrice", e.target.value)
                    }
                    placeholder="0"
                    className="w-full rounded-xl border border-gray-200 px-3 py-3 text-sm outline-none focus:border-orange-500"
                  />
                </div>

                <div>
                  <label className="mb-2 block text-xs text-gray-500">
                    Maximum (₹)
                  </label>

                  <input
                    type="number"
                    min="0"
                    value={filters.maxPrice}
                    onChange={(e) =>
                      updateFilter("maxPrice", e.target.value)
                    }
                    placeholder="10000"
                    className="w-full rounded-xl border border-gray-200 px-3 py-3 text-sm outline-none focus:border-orange-500"
                  />
                </div>
              </div>

              {filters.minPrice &&
                filters.maxPrice &&
                Number(filters.minPrice) > Number(filters.maxPrice) && (
                  <p className="mt-2 text-xs text-red-500">
                    Minimum price cannot exceed maximum price.
                  </p>
                )}
            </div>

            <button
              onClick={clearFilters}
              className="mt-6 flex w-full items-center justify-center gap-2 rounded-xl border border-gray-200 py-3 text-sm font-semibold text-gray-600 transition hover:bg-gray-50"
            >
              <X size={16} />
              Reset Filters
            </button>
          </aside>

          {/* Product Results */}
          <div>
            {loading ? (
              <div className="flex min-h-80 items-center justify-center">
                <Loader2
                  size={35}
                  className="animate-spin text-orange-500"
                />
              </div>
            ) : error ? (
              <div className="rounded-2xl bg-red-50 p-8 text-center text-red-600">
                {error}
              </div>
            ) : products.length === 0 ? (
              <div className="rounded-2xl border border-gray-100 bg-white px-5 py-20 text-center">
                <PackageSearch
                  size={50}
                  className="mx-auto text-gray-300"
                />

                <h3 className="mt-4 text-xl font-bold text-gray-900">
                  No products found
                </h3>

                <p className="mt-2 text-sm text-gray-500">
                  Try changing your category, price range or search.
                </p>

                <button
                  onClick={clearFilters}
                  className="mt-6 rounded-xl bg-orange-500 px-6 py-3 text-sm font-semibold text-white hover:bg-orange-600"
                >
                  Clear Filters
                </button>
              </div>
            ) : (
              <>
                <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 xl:grid-cols-3">
                  {products.map((product) => (
                    <ProductCard
                      key={product._id}
                      product={product}
                    />
                  ))}
                </div>

                {/* Pagination */}
                {pagination && pagination.totalPages > 1 && (
                  <div className="mt-12 flex flex-wrap items-center justify-center gap-3">
                    <button
                      disabled={filters.page <= 1}
                      onClick={() =>
                        updateFilter("page", filters.page - 1)
                      }
                      className="rounded-xl border border-gray-200 bg-white px-5 py-2.5 text-sm font-semibold text-gray-700 hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-40"
                    >
                      Previous
                    </button>

                    <span className="text-sm font-medium text-gray-600">
                      Page {pagination.currentPage} of{" "}
                      {pagination.totalPages}
                    </span>

                    <button
                      disabled={filters.page >= pagination.totalPages}
                      onClick={() =>
                        updateFilter("page", filters.page + 1)
                      }
                      className="rounded-xl border border-gray-200 bg-white px-5 py-2.5 text-sm font-semibold text-gray-700 hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-40"
                    >
                      Next
                    </button>
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      </section>
    </main>
  );
};

export default ProductsPage;
