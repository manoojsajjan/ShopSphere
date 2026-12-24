
import { useEffect, useState } from "react";
import { ArrowRight, Loader2, Search, ShoppingBag } from "lucide-react";

import ProductCard from "../components/ProductCard";
import CategorySection from "../components/CategorySection";
import { getProducts } from "../services/productService";
import type { Product } from "../types/product";

const HomePage = () => {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");

  useEffect(() => {
    const fetchProducts = async () => {
      try {
        const data = await getProducts();
        setProducts(data);
      } catch (error) {
        console.error("Failed to load products:", error);
        setError("Unable to load products. Please try again.");
      } finally {
        setLoading(false);
      }
    };

    fetchProducts();
  }, []);

  const filteredProducts = products.filter((product) =>
    product.name.toLowerCase().includes(search.toLowerCase()) ||
    product.category.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <main className="min-h-screen bg-white">

      {/* Hero Section */}
      <section className="mx-auto max-w-7xl px-5 pt-8">
        <div className="relative overflow-hidden rounded-3xl bg-gray-900">

          <div className="relative z-10 max-w-2xl p-8 md:p-16">
            <span className="text-sm font-semibold text-orange-400">
              NEW COLLECTION 2026
            </span>

            <h1 className="mt-4 text-4xl font-extrabold leading-tight text-white md:text-6xl">
              Discover Your
              <span className="text-orange-400"> Style.</span>
            </h1>

            <p className="mt-5 leading-relaxed text-gray-300">
              Explore amazing products, discover new trends
              and enjoy shopping with ShopSphere.
            </p>

            <button
              onClick={() =>
                document.getElementById("products")?.scrollIntoView({
                  behavior: "smooth",
                })
              }
              className="mt-8 flex items-center gap-2 rounded-xl bg-orange-500 px-7 py-3 font-semibold text-white transition hover:bg-orange-600"
            >
              Shop Now
              <ArrowRight size={18} />
            </button>
          </div>

          <div className="absolute right-0 top-0 h-full w-1/2 bg-gradient-to-l from-orange-500 to-transparent opacity-20" />
        </div>
      </section>

      {/* Homepage Category Section */}
      <CategorySection />

      {/* Featured Products Section */}
      <section
        id="products"
        className="mx-auto max-w-7xl px-5 py-16"
      >
        <div className="mb-8 flex flex-col justify-between gap-5 md:flex-row md:items-end">

          <div>
            <p className="text-sm font-semibold text-orange-500">
              OUR COLLECTION
            </p>

            <h2 className="mt-2 text-3xl font-extrabold text-gray-900">
              Featured Products
            </h2>

            <p className="mt-2 text-gray-500">
              Discover our handpicked products.
            </p>
          </div>

          {/* Product Search */}
          <div className="relative w-full md:w-80">
            <Search
              className="absolute left-4 top-3.5 text-gray-400"
              size={19}
            />

            <input
              type="text"
              placeholder="Search products..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full rounded-xl border border-gray-200 py-3 pl-11 pr-4 outline-none transition focus:ring-2 focus:ring-orange-400"
            />
          </div>
        </div>

        {/* Product Results */}
        {loading ? (
          <div className="flex justify-center py-20">
            <Loader2
              className="animate-spin text-orange-500"
              size={35}
            />
          </div>
        ) : error ? (
          <p className="py-16 text-center text-red-500">
            {error}
          </p>
        ) : filteredProducts.length === 0 ? (
          <div className="py-16 text-center">
            <ShoppingBag
              className="mx-auto text-gray-300"
              size={45}
            />
            <p className="mt-4 text-gray-500">
              No products found.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {filteredProducts.map((product) => (
              <ProductCard
                key={product._id}
                product={product}
              />
            ))}
          </div>
        )}
      </section>

    </main>
  );
};

export default HomePage;
