
import { useEffect, useState } from "react";
import axios from "axios";
import {
  Plus,
  Package,
  Trash2,
  Edit,
  Loader2,
  RefreshCw,
} from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import type { Product } from "../types/product";

const API_URL = import.meta.env.VITE_API_URL;

interface SellerProduct extends Product {
  approvalStatus?: "pending" | "approved" | "rejected";
  rejectionReason?: string;
}

const SellerProductsPage = () => {
  const { token, user } = useAuth();
  const navigate = useNavigate();

  const [products, setProducts] = useState<SellerProduct[]>([]);
  const [loading, setLoading] = useState(true);
  const [deletingId, setDeletingId] = useState("");
  const [error, setError] = useState("");

  const fetchProducts = async () => {
    if (!token) {
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      setError("");

      const response = await axios.get(
        `${API_URL}/products/seller/mine`,
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );

      setProducts(response.data.products || []);
    } catch (err) {
      if (axios.isAxiosError(err)) {
        setError(
          err.response?.data?.message || "Unable to load your products."
        );
      } else {
        setError("Something went wrong.");
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProducts();
  }, [token]);

  const handleDelete = async (id: string) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this product?"
    );

    if (!confirmed) return;

    try {
      setDeletingId(id);
      setError("");

      await axios.delete(`${API_URL}/products/seller/${id}`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      setProducts((previous) =>
        previous.filter((product) => product._id !== id)
      );
    } catch (err) {
      if (axios.isAxiosError(err)) {
        setError(
          err.response?.data?.message || "Unable to delete product."
        );
      } else {
        setError("Something went wrong.");
      }
    } finally {
      setDeletingId("");
    }
  };

  if (user?.role !== "seller") {
    return (
      <div className="px-5 py-24 text-center">
        <h1 className="text-2xl font-bold">Seller Access Required</h1>
        <p className="mt-2 text-gray-500">
          Only approved sellers can manage products.
        </p>
      </div>
    );
  }

  return (
    <main className="min-h-screen bg-gray-50 px-5 py-10">
      <div className="mx-auto max-w-7xl">

        {/* Header */}
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <p className="text-sm font-semibold uppercase tracking-widest text-orange-500">
              Seller Center
            </p>
            <h1 className="mt-2 text-3xl font-extrabold text-gray-900">
              My Products
            </h1>
            <p className="mt-2 text-gray-500">
              Manage your product catalogue and inventory.
            </p>
          </div>

          <Link
            to="/seller/products/new"
            className="flex items-center justify-center gap-2 rounded-xl bg-orange-500 px-6 py-3 font-semibold text-white hover:bg-orange-600"
          >
            <Plus size={19} /> Add Product
          </Link>
        </div>

        {/* Summary */}
        <div className="mt-7 rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
          <div className="flex items-center gap-3">
            <div className="rounded-xl bg-orange-50 p-3 text-orange-500">
              <Package size={23} />
            </div>
            <div>
              <p className="text-sm text-gray-500">Your total products</p>
              <h2 className="text-2xl font-bold text-gray-900">
                {products.length}
              </h2>
            </div>
          </div>
        </div>

        {error && (
          <div className="mt-5 rounded-xl bg-red-50 p-4 text-sm text-red-600">
            {error}
          </div>
        )}

        {/* Product List */}
        <div className="mt-7 overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm">
          <div className="flex items-center justify-between border-b border-gray-100 p-5">
            <h2 className="font-bold text-gray-900">Product Catalogue</h2>

            <button
              onClick={fetchProducts}
              className="flex items-center gap-2 text-sm font-semibold text-gray-500 hover:text-orange-500"
            >
              <RefreshCw size={16} /> Refresh
            </button>
          </div>

          {loading ? (
            <div className="flex justify-center py-20">
              <Loader2 className="animate-spin text-orange-500" size={32} />
            </div>
          ) : products.length === 0 ? (
            <div className="px-5 py-20 text-center">
              <Package className="mx-auto text-gray-300" size={48} />
              <h3 className="mt-4 text-xl font-bold text-gray-900">
                No products yet
              </h3>
              <p className="mt-2 text-gray-500">
                Start building your store by adding your first product.
              </p>
              <Link
                to="/seller/products/new"
                className="mt-6 inline-flex items-center gap-2 rounded-xl bg-orange-500 px-6 py-3 font-semibold text-white hover:bg-orange-600"
              >
                <Plus size={18} /> Add Your First Product
              </Link>
            </div>
          ) : (
            <div className="divide-y divide-gray-100">
              {products.map((product) => (
                <div
                  key={product._id}
                  className="flex flex-col gap-4 p-5 sm:flex-row sm:items-center"
                >
                  <img
                    src={product.images?.[0] || ""}
                    alt={product.name}
                    className="h-20 w-20 rounded-xl bg-gray-100 object-cover"
                  />

                  <div className="min-w-0 flex-1">
                    <h3 className="font-bold text-gray-900">
                      {product.name}
                    </h3>
                    <p className="mt-1 text-sm text-gray-500">
                      {product.category} · {product.brand}
                    </p>
                    <p className="mt-1 font-semibold text-gray-900">
                      ₹{product.price.toLocaleString("en-IN")}
                      <span className="ml-3 text-sm font-normal text-gray-500">
                        Stock: {product.stock}
                      </span>
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-3">
                    <span
                      className={`rounded-full px-3 py-1.5 text-xs font-semibold capitalize ${
                        product.approvalStatus === "approved"
                          ? "bg-green-50 text-green-700"
                          : product.approvalStatus === "rejected"
                          ? "bg-red-50 text-red-700"
                          : "bg-amber-50 text-amber-700"
                      }`}
                    >
                      {product.approvalStatus || "Unknown"}
                    </span>

                    <button
                      onClick={() =>
                        navigate(`/seller/products/edit/${product._id}`)
                      }
                      className="rounded-lg border border-gray-200 p-2.5 text-gray-600 hover:border-orange-300 hover:text-orange-500"
                      aria-label={`Edit ${product.name}`}
                    >
                      <Edit size={17} />
                    </button>

                    <button
                      onClick={() => handleDelete(product._id)}
                      disabled={deletingId === product._id}
                      className="rounded-lg border border-gray-200 p-2.5 text-red-500 hover:bg-red-50 disabled:opacity-50"
                      aria-label={`Delete ${product.name}`}
                    >
                      {deletingId === product._id ? (
                        <Loader2 size={17} className="animate-spin" />
                      ) : (
                        <Trash2 size={17} />
                      )}
                    </button>
                  </div>

                  {product.approvalStatus === "rejected" &&
                    product.rejectionReason && (
                      <p className="w-full rounded-lg bg-red-50 p-3 text-sm text-red-600">
                        Reason: {product.rejectionReason}
                      </p>
                    )}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </main>
  );
};

export default SellerProductsPage;
