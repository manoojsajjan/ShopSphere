
import { useEffect, useState } from "react";
import { ArrowRight, LayoutGrid, Loader2, PackageSearch } from "lucide-react";
import { Link } from "react-router-dom";
import { getProducts } from "../services/productService";
import type { Product } from "../types/product";

interface Category {
    name: string;
    count: number;
    image: string;
}

const CategoriesPage = () => {
    const [categories, setCategories] = useState<Category[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        const fetchCategories = async () => {
            try {
                setLoading(true);
                setError("");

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
                    Array.from(categoryMap.values()).sort((a, b) =>
                        a.name.localeCompare(b.name)
                    )
                );
            } catch (err) {
                console.error("Failed to fetch categories:", err);
                setError("Unable to load categories. Please try again.");
            } finally {
                setLoading(false);
            }
        };

        fetchCategories();
    }, []);

    return (

        <main className="min-h-screen bg-gray-50">
            {/* Hero */}
            <section className="bg-gray-950 px-5 py-16 text-white md:py-20">
                <div className="mx-auto max-w-7xl">
                    <div className="flex items-center gap-2 text-sm font-medium text-orange-400">
                        <LayoutGrid size={18} />
                        Explore ShopSphere
                    </div>

                    <h1 className="mt-5 text-4xl font-extrabold md:text-5xl">
                        Explore Our <span className="text-orange-500">Categories</span>
                    </h1>

                    <p className="mt-5 max-w-2xl leading-8 text-gray-300">
                        Find exactly what you're looking for. Browse our product
                        categories and discover something you'll love.
                    </p>

                    <div className="mt-8 inline-flex rounded-xl border border-white/10 bg-white/10 px-5 py-3 text-sm text-gray-200">
                        {categories.length} categories available
                    </div>
                </div>
            </section>

            {/* Category Grid */}
            <section className="mx-auto max-w-7xl px-5 py-16">
                <div className="mb-9 flex flex-wrap items-end justify-between gap-4">
                    <div>
                        <p className="font-semibold uppercase tracking-widest text-orange-500">
                            Shop by category
                        </p>
                        <h2 className="mt-2 text-2xl font-bold text-gray-900 md:text-3xl">
                            Find your favourites
                        </h2>
                    </div>

                    <Link
                        to="/products"
                        className="flex items-center gap-2 text-sm font-semibold text-orange-500 hover:text-orange-600"
                    >
                        View all products <ArrowRight size={17} />
                    </Link>
                </div>

                {loading ? (
                    <div className="flex min-h-64 items-center justify-center">
                        <Loader2 className="animate-spin text-orange-500" size={35} />
                    </div>
                ) : error ? (
                    <div className="rounded-2xl bg-red-50 p-8 text-center text-red-600">
                        <p>{error}</p>
                        <button
                            onClick={() => window.location.reload()}
                            className="mt-4 rounded-lg bg-red-600 px-5 py-2 text-sm font-semibold text-white hover:bg-red-700"
                        >
                            Try Again
                        </button>
                    </div>
                ) : categories.length === 0 ? (
                    <div className="rounded-2xl border border-gray-100 bg-white px-5 py-16 text-center">
                        <PackageSearch
                            className="mx-auto text-gray-300"
                            size={48}
                        />
                        <h3 className="mt-4 text-xl font-bold text-gray-900">
                            No categories available
                        </h3>
                        <p className="mt-2 text-gray-500">
                            Categories will appear here when products are added.
                        </p>
                    </div>
                ) : (

                    <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                        {categories.map((category) => (
                            <Link
                                key={category.name}
                                to={`/products?category=${encodeURIComponent(category.name)}`}
                                className="group overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm transition duration-300 hover:-translate-y-1 hover:shadow-xl"
                            >
                                <div className="relative h-56 overflow-hidden bg-gray-100">
                                    {category.image ? (
                                        <img
                                            src={category.image}
                                            alt={category.name}
                                            loading="lazy"
                                            className="h-full w-full object-cover transition duration-500 group-hover:scale-110"
                                        />
                                    ) : (
                                        <div className="flex h-full items-center justify-center bg-orange-50">
                                            <PackageSearch
                                                size={55}
                                                className="text-orange-300"
                                            />
                                        </div>
                                    )}

                                    <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-transparent" />

                                    <span className="absolute bottom-4 left-4 rounded-full bg-white/95 px-3 py-1.5 text-xs font-semibold text-gray-800">
                                        {category.count}{" "}
                                        {category.count === 1 ? "Product" : "Products"}
                                    </span>
                                </div>

                                <div className="flex items-center justify-between p-5">
                                    <div>
                                        <h3 className="text-lg font-bold capitalize text-gray-900 transition group-hover:text-orange-500">
                                            {category.name}
                                        </h3>
                                        <p className="mt-1 text-sm text-gray-500">
                                            Explore collection
                                        </p>
                                    </div>

                                    <span className="flex h-10 w-10 items-center justify-center rounded-full bg-orange-50 text-orange-500 transition group-hover:bg-orange-500 group-hover:text-white">
                                        <ArrowRight size={19} />
                                    </span>
                                </div>
                            </Link>
                        ))}
                    </div>
                )}
            </section>

            {/* Bottom CTA */}
            <section className="px-5 pb-16">
                <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-6 rounded-3xl bg-orange-50 p-8 text-center sm:flex-row sm:text-left md:p-12">
                    <div>
                        <h2 className="text-2xl font-bold text-gray-900">
                            Can't find what you're looking for?
                        </h2>
                        <p className="mt-2 text-gray-500">
                            Explore our complete product collection.
                        </p>
                    </div>

                    <Link
                        to="/products"
                        className="shrink-0 rounded-xl bg-orange-500 px-7 py-3.5 font-semibold text-white transition hover:bg-orange-600"
                    >
                        Explore Products
                    </Link>
                </div>
            </section>
        </main>
    );
};

export default CategoriesPage;
