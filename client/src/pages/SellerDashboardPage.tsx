
import { useEffect, useState } from "react";
import axios from "axios";
import {
  Package,
  CheckCircle,
  Clock,
  AlertTriangle,
  Plus,
  ArrowRight,
  Loader2,
  Store,
} from "lucide-react";
import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import type { Product } from "../types/product";

const API_URL = import.meta.env.VITE_API_URL;

interface SellerProduct extends Product {
  approvalStatus?: "pending" | "approved" | "rejected";
  rejectionReason?: string;
}

const SellerDashboardPage = () => {
  const { token, user } = useAuth();

  const [products, setProducts] = useState<SellerProduct[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchSellerProducts = async () => {
      if (!token) {
        setLoading(false);
        return;
      }

      try {
        const response = await axios.get(
          `${API_URL}/products/seller/mine`,
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }
        );

        setProducts(response.data.products || []);
      } catch (err) {
        console.error(err);
        setError("Unable to load your seller dashboard.");
      } finally {
        setLoading(false);
      }
    };

    fetchSellerProducts();
  }, [token]);

  if (user?.role !== "seller") {
    return (
      <div className="px-5 py-24 text-center">
        <Store className="mx-auto text-orange-500" size={45} />
        <h1 className="mt-4 text-2xl font-bold">Seller Access Required</h1>
        <p className="mt-2 text-gray-500">
          Only approved sellers can access this dashboard.
        </p>
      </div>
    );
  }

  const totalProducts = products.length;
  const approvedProducts = products.filter(
    (p) => p.approvalStatus === "approved"
  ).length;
  const pendingProducts = products.filter(
    (p) => p.approvalStatus === "pending"
  ).length;
  const rejectedProducts = products.filter(
    (p) => p.approvalStatus === "rejected"
  ).length;
  const totalStock = products.reduce(
    (total, product) => total + product.stock,
    0
  );

  const stats = [
    {
      label: "Total Products",
      value: totalProducts,
      icon: Package,
      color: "text-blue-600 bg-blue-50",
    },
    {
      label: "Approved Products",
      value: approvedProducts,
      icon: CheckCircle,
      color: "text-green-600 bg-green-50",
    },
    {
      label: "Pending Approval",
      value: pendingProducts,
      icon: Clock,
      color: "text-amber-600 bg-amber-50",
    },
    {
      label: "Rejected Products",
      value: rejectedProducts,
      icon: AlertTriangle,
      color: "text-red-600 bg-red-50",
    },
  ];

  if (loading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <Loader2 className="animate-spin text-orange-500" size={35} />
      </div>
    );
  }

  return (
    <main className="min-h-screen bg-gray-50 px-5 py-10">
      <div className="mx-auto max-w-7xl">

        {/* Header */}
        <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
          <div>
            <p className="text-sm font-semibold uppercase tracking-widest text-orange-500">
              Seller Center
            </p>
            <h1 className="mt-2 text-3xl font-extrabold text-gray-900">
              Welcome, {user?.name || "Seller"}!
            </h1>
            <p className="mt-2 text-gray-500">
              Manage your store and products from here.
            </p>
          </div>

          <Link
            to="/seller/products/new"
            className="flex items-center justify-center gap-2 rounded-xl bg-orange-500 px-6 py-3 font-semibold text-white transition hover:bg-orange-600"
          >
            <Plus size={19} /> Add Product
          </Link>
        </div>

        {error && (
          <div className="mt-6 rounded-xl bg-red-50 p-4 text-sm text-red-600">
            {error}
          </div>
        )}

        {/* Statistics */}
        <div className="mt-9 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {stats.map((stat) => {
            const Icon = stat.icon;

            return (
              <div
                key={stat.label}
                className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm"
              >
                <div className="flex items-center justify-between">
                  <p className="text-sm text-gray-500">{stat.label}</p>
                  <div className={`rounded-xl p-3 ${stat.color}`}>
                    <Icon size={22} />
                  </div>
                </div>
                <h2 className="mt-5 text-3xl font-bold text-gray-900">
                  {stat.value}
                </h2>
              </div>
            );
          })}
        </div>

        {/* Inventory */}
        <div className="mt-6 rounded-2xl border border-gray-100 bg-white p-6 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500">Total inventory</p>
              <h2 className="mt-2 text-3xl font-bold text-gray-900">
                {totalStock} <span className="text-base font-medium text-gray-400">units</span>
              </h2>
            </div>
            <Package size={32} className="text-orange-500" />
          </div>
        </div>

        {/* Quick Actions */}
        <div className="mt-9">
          <h2 className="text-xl font-bold text-gray-900">Quick Actions</h2>

          <div className="mt-5 grid gap-5 md:grid-cols-2">
            <Link
              to="/seller/products"
              className="group flex items-center justify-between rounded-2xl border border-gray-100 bg-white p-6 shadow-sm transition hover:shadow-md"
            >
              <div>
                <h3 className="font-bold text-gray-900">Manage Products</h3>
                <p className="mt-2 text-sm text-gray-500">
                  View and manage your product catalogue.
                </p>
              </div>
              <ArrowRight className="text-orange-500 transition group-hover:translate-x-1" />
            </Link>

            <Link
              to="/seller/products/new"
              className="group flex items-center justify-between rounded-2xl border border-gray-100 bg-white p-6 shadow-sm transition hover:shadow-md"
            >
              <div>
                <h3 className="font-bold text-gray-900">Add New Product</h3>
                <p className="mt-2 text-sm text-gray-500">
                  Submit a new product for approval.
                </p>
              </div>
              <Plus className="text-orange-500" />
            </Link>
          </div>
        </div>

        {/* Recent Products */}
        <div className="mt-9 rounded-2xl border border-gray-100 bg-white p-6 shadow-sm">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-bold text-gray-900">
              Recent Products
            </h2>
            <Link
              to="/seller/products"
              className="text-sm font-semibold text-orange-500 hover:text-orange-600"
            >
              View All
            </Link>
          </div>

          {products.length === 0 ? (
            <p className="py-12 text-center text-gray-500">
              You haven't added any products yet.
            </p>
          ) : (
            <div className="mt-5 divide-y divide-gray-100">
              {products.slice(0, 5).map((product) => (
                <div
                  key={product._id}
                  className="flex items-center gap-4 py-4"
                >
                  <img
                    src={product.images?.[0] || ""}
                    alt={product.name}
                    className="h-14 w-14 rounded-xl bg-gray-100 object-cover"
                  />

                  <div className="min-w-0 flex-1">
                    <h3 className="truncate font-semibold text-gray-900">
                      {product.name}
                    </h3>
                    <p className="text-sm text-gray-500">
                      ₹{product.price.toLocaleString("en-IN")} · Stock: {product.stock}
                    </p>
                  </div>

                  <span className="rounded-full bg-gray-100 px-3 py-1 text-xs font-semibold capitalize text-gray-600">
                    {product.approvalStatus || "Unknown"}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>

      </div>
    </main>
  );
};

export default SellerDashboardPage;
