
import { useEffect, useState } from "react";
import axios from "axios";
import { Check, X, Package, Clock, RefreshCw } from "lucide-react";
import { useAuth } from "../context/AuthContext";

const API_URL = import.meta.env.VITE_API_URL;

interface AdminProduct {
  _id: string;
  name: string;
  description: string;
  price: number;
  originalPrice: number;
  category: string;
  brand: string;
  images: string[];
  stock: number;
  approvalStatus: "pending" | "approved" | "rejected";
  rejectionReason?: string;
  seller?: {
    name: string;
    email: string;
  };
}

export default function AdminProductApprovalsPage() {
  const { token, user } = useAuth();

  const [products, setProducts] = useState<AdminProduct[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState("pending");
  const [reasons, setReasons] = useState<Record<string, string>>({});
  const [updatingId, setUpdatingId] = useState<string | null>(null);
  const [error, setError] = useState("");

  const fetchProducts = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await axios.get(
        `${API_URL}/products/admin/all`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      setProducts(response.data.products || []);
    } catch (err) {
      setError("Unable to load products. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (token && user?.role === "admin") {
      fetchProducts();
    } else {
      setLoading(false);
    }
  }, [token, user?.role]);

  const reviewProduct = async (
    id: string,
    status: "approved" | "rejected"
  ) => {
    const rejectionReason = reasons[id]?.trim() || "";

    if (status === "rejected" && !rejectionReason) {
      alert("Please enter a rejection reason.");
      return;
    }

    try {
      setUpdatingId(id);

      await axios.patch(
        `${API_URL}/products/admin/${id}/review`,
        {
          status,
          rejectionReason,
        },
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      await fetchProducts();
      setReasons((previous) => {
        const updated = { ...previous };
        delete updated[id];
        return updated;
      });
    } catch (err: any) {
      alert(
        err.response?.data?.message ||
          "Unable to update product status."
      );
    } finally {
      setUpdatingId(null);
    }
  };

  const filteredProducts =
    filter === "all"
      ? products
      : products.filter(
          (product) => product.approvalStatus === filter
        );

  const pendingCount = products.filter(
    (product) => product.approvalStatus === "pending"
  ).length;

  if (user?.role !== "admin") {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50 px-4">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-gray-900">
            Access Denied
          </h2>
          <p className="mt-2 text-gray-500">
            Only administrators can access this page.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 px-4 py-10 sm:px-6 lg:px-10">
      <div className="mx-auto max-w-7xl">
        <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <p className="text-sm font-semibold text-orange-600">
              ADMINISTRATION
            </p>
            <h1 className="mt-1 text-3xl font-bold text-gray-900">
              Product Approvals
            </h1>
            <p className="mt-2 text-gray-500">
              Review products submitted by ShopSphere sellers.
            </p>
          </div>

          <button
            onClick={fetchProducts}
            className="flex items-center justify-center gap-2 rounded-xl border border-gray-200 bg-white px-4 py-3 font-medium text-gray-700 hover:bg-gray-100"
          >
            <RefreshCw size={17} />
            Refresh
          </button>
        </div>

        <div className="mb-8 grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
            <Package className="mb-3 text-orange-500" />
            <p className="text-sm text-gray-500">Total Products</p>
            <h2 className="mt-1 text-2xl font-bold">
              {products.length}
            </h2>
          </div>

          <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
            <Clock className="mb-3 text-amber-500" />
            <p className="text-sm text-gray-500">Pending Review</p>
            <h2 className="mt-1 text-2xl font-bold">
              {pendingCount}
            </h2>
          </div>

          <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
            <Check className="mb-3 text-green-600" />
            <p className="text-sm text-gray-500">Approved Products</p>
            <h2 className="mt-1 text-2xl font-bold">
              {products.filter(
                (p) => p.approvalStatus === "approved"
              ).length}
            </h2>
          </div>
        </div>

        <div className="mb-6 flex flex-wrap gap-2">
          {["pending", "approved", "rejected", "all"].map(
            (status) => (
              <button
                key={status}
                onClick={() => setFilter(status)}
                className={`rounded-full px-5 py-2 text-sm font-semibold capitalize transition ${
                  filter === status
                    ? "bg-orange-500 text-white"
                    : "border border-gray-200 bg-white text-gray-600 hover:border-orange-300"
                }`}
              >
                {status}
              </button>
            )
          )}
        </div>

        {error && (
          <div className="mb-5 rounded-xl bg-red-50 p-4 text-sm text-red-600">
            {error}
          </div>
        )}

        {loading ? (
          <div className="py-20 text-center text-gray-500">
            Loading products...
          </div>
        ) : filteredProducts.length === 0 ? (
          <div className="rounded-2xl border border-gray-100 bg-white py-20 text-center">
            <Package className="mx-auto mb-4 text-gray-300" size={40} />
            <h3 className="text-lg font-semibold text-gray-800">
              No products found
            </h3>
            <p className="mt-2 text-sm text-gray-500">
              There are no products in this category.
            </p>
          </div>
        ) : (
          <div className="space-y-5">
            {filteredProducts.map((product) => (
              <div
                key={product._id}
                className="overflow-hidden rounded-2xl border border-gray-100 bg-white p-5 shadow-sm"
              >
                <div className="flex flex-col gap-5 md:flex-row">
                  <img
                    src={
                      product.images?.[0] ||
                      "https://placehold.co/200x200?text=Product"
                    }
                    alt={product.name}
                    className="h-40 w-full rounded-xl bg-gray-100 object-cover md:w-40"
                  />

                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div>
                        <h3 className="text-xl font-bold text-gray-900">
                          {product.name}
                        </h3>
                        <p className="mt-1 text-sm text-gray-500">
                          {product.category} · {product.brand}
                        </p>
                      </div>

                      <span
                        className={`rounded-full px-3 py-1 text-xs font-semibold capitalize ${
                          product.approvalStatus === "approved"
                            ? "bg-green-50 text-green-700"
                            : product.approvalStatus === "rejected"
                            ? "bg-red-50 text-red-700"
                            : "bg-amber-50 text-amber-700"
                        }`}
                      >
                        {product.approvalStatus}
                      </span>
                    </div>

                    <p className="mt-3 line-clamp-2 text-sm text-gray-600">
                      {product.description}
                    </p>

                    <div className="mt-4 flex flex-wrap gap-5 text-sm">
                      <span className="font-bold text-gray-900">
                        ₹{product.price.toLocaleString("en-IN")}
                      </span>
                      <span className="text-gray-500">
                        Stock: {product.stock}
                      </span>
                      <span className="text-gray-500">
                        Seller: {product.seller?.name || "Unknown"}
                      </span>
                    </div>

                    {product.approvalStatus === "rejected" &&
                      product.rejectionReason && (
                        <p className="mt-3 rounded-lg bg-red-50 p-3 text-sm text-red-700">
                          Previous reason: {product.rejectionReason}
                        </p>
                      )}

                    {product.approvalStatus !== "approved" && (
                      <div className="mt-5">
                        {product.approvalStatus === "pending" && (
                          <textarea
                            value={reasons[product._id] || ""}
                            onChange={(e) =>
                              setReasons((previous) => ({
                                ...previous,
                                [product._id]: e.target.value,
                              }))
                            }
                            placeholder="Enter rejection reason if rejecting..."
                            rows={2}
                            className="w-full rounded-xl border border-gray-200 p-3 text-sm outline-none focus:border-orange-400"
                          />
                        )}

                        <div className="mt-3 flex flex-wrap gap-3">
                          <button
                            disabled={updatingId === product._id}
                            onClick={() =>
                              reviewProduct(product._id, "approved")
                            }
                            className="flex items-center gap-2 rounded-xl bg-green-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-green-700 disabled:opacity-50"
                          >
                            <Check size={16} />
                            Approve
                          </button>

                          <button
                            disabled={
                              updatingId === product._id ||
                              product.approvalStatus === "rejected"
                            }
                            onClick={() =>
                              reviewProduct(product._id, "rejected")
                            }
                            className="flex items-center gap-2 rounded-xl bg-red-50 px-5 py-2.5 text-sm font-semibold text-red-600 hover:bg-red-100 disabled:opacity-50"
                          >
                            <X size={16} />
                            Reject
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
