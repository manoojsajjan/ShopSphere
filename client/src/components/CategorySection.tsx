
import { useEffect, useState } from "react";
import { ArrowRight, Loader2, PackageSearch } from "lucide-react";
import { Link } from "react-router-dom";
import { getProducts } from "../services/productService";
import type { Product } from "../types/product";

interface Category {
  name: string;
  count: number;
  image: string;
}

const CategorySection = () => {
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const products: Product[] = await getProducts();

        const categoryMap = new Map<string, Category>();

        products.forEach((product) => {
          const name = product.category?.trim();

          if (!name) return;

          const existing = categoryMap.get(name);

          if (existing) {
            existing.count += 1;
          } else {
            categoryMap.set(name, {
              name,
              count: 1,
              image: product.images?.[0] || "",
            });
          }
        });

        setCategories(
          Array.from(categoryMap.values())
            .sort((a, b) => a.name.localeCompare(b.name))
            .slice(0, 6)
        );
      } catch (error) {
        console.error("Failed to load homepage categories:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchCategories();
  }, []);

  return (
    <section className="bg-white px-5 py-16 md:py-20">
      <div className="mx-auto max-w-7xl">

        {/* Section Heading */}
        <div className="mb-9 flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-sm font-semibold uppercase tracking-widest text-orange-500">
              Explore collections
            </p>

            <h2 className="mt-2 text-3xl font-bold text-gray-900 md:text-4xl">
              Shop by Category
            </h2>

            <p className="mt-3 text-gray-500">
              Discover products across your favourite categories.
            </p>
          </div>

          <Link
            to="/categories"
            className="flex items-center gap-2 font-semibold text-orange-500 transition hover:text-orange-600"
          >
            View All Categories
            <ArrowRight size={18} />
          </Link>
        </div>

        {/* Loading */}
        {loading ? (
          <div className="flex min-h-48 items-center justify-center">
            <Loader2
              size={32}
              className="animate-spin text-orange-500"
            />
          </div>
        ) : categories.length === 0 ? (
          <div className="rounded-2xl bg-gray-50 py-12 text-center">
            <PackageSearch
              size={42}
              className="mx-auto text-gray-300"
            />
            <p className="mt-3 text-gray-500">
              Categories will appear here when products are added.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
            {categories.map((category) => (
              <Link
                key={category.name}
                to={`/products?category=${encodeURIComponent(category.name)}`}
                className="group overflow-hidden rounded-2xl border border-gray-100 bg-white transition duration-300 hover:-translate-y-1 hover:border-orange-200 hover:shadow-lg"
              >
                {/* Category Image */}
                <div className="relative h-32 overflow-hidden bg-orange-50 sm:h-40">
                  {category.image ? (
                    <img
                      src={category.image}
                      alt={category.name}
                      loading="lazy"
                      className="h-full w-full object-cover transition duration-500 group-hover:scale-110"
                    />
                  ) : (
                    <div className="flex h-full items-center justify-center">
                      <PackageSearch
                        size={38}
                        className="text-orange-300"
                      />
                    </div>
                  )}
                </div>

                {/* Category Information */}
                <div className="p-3 text-center sm:p-4">
                  <h3 className="truncate text-sm font-bold capitalize text-gray-900 transition group-hover:text-orange-500 sm:text-base">
                    {category.name}
                  </h3>

                  <p className="mt-1 text-xs text-gray-500">
                    {category.count}{" "}
                    {category.count === 1 ? "Product" : "Products"}
                  </p>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </section>
  );
};

export default CategorySection;
