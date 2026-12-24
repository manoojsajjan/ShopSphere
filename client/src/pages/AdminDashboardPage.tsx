
import { useEffect, useState } from "react";
import axios from "axios";
import { Link } from "react-router-dom";
import {
  Users,
  UserRound,
  Store,
  Package,
  Clock,
  ShoppingBag,
  IndianRupee,
  RefreshCw,
  ArrowRight,
} from "lucide-react";
import { useAuth } from "../context/AuthContext";

const API_URL = import.meta.env.VITE_API_URL;

interface DashboardStats {
  totalUsers: number;
  totalCustomers: number;
  totalSellers: number;
  totalProducts: number;
  pendingProducts: number;
  totalOrders: number;
  totalRevenue: number;
}

interface RecentOrder {
  _id: string;
  orderNumber: string;
  customer: {
    name: string;
    email: string;
  };
  totalAmount: number;
  orderStatus: string;
  createdAt: string;
}

const emptyStats: DashboardStats = {
  totalUsers: 0,
  totalCustomers: 0,
  totalSellers: 0,
  totalProducts: 0,
  pendingProducts: 0,
  totalOrders: 0,
  totalRevenue: 0,
};

export default function AdminDashboardPage() {
  const { token, user } = useAuth();

  const [stats, setStats] = useState<DashboardStats>(emptyStats);
  const [recentOrders, setRecentOrders] = useState<RecentOrder[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchDashboard = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await axios.get(
        `${API_URL}/orders/admin/stats`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      setStats(response.data.stats);
      setRecentOrders(response.data.recentOrders || []);
    } catch (err: any) {
      setError(
        err.response?.data?.message ||
          "Unable to load dashboard statistics."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (token && user?.role === "admin") {
      fetchDashboard();
    } else {
      setLoading(false);
    }
  }, [token, user?.role]);

  const formatCurrency = (amount: number) =>
    `₹${amount.toLocaleString("en-IN")}`;

  const cards = [
    {
      title: "Total Users",
      value: stats.totalUsers,
      icon: Users,
      color: "bg-blue-50 text-blue-600",
    },
    {
      title: "Customers",
      value: stats.totalCustomers,
      icon: UserRound,
      color: "bg-purple-50 text-purple-600",
    },
    {
      title: "Sellers",
      value: stats.totalSellers,
      icon: Store,
      color: "bg-orange-50 text-orange-600",
    },
    {
      title: "Total Products",
      value: stats.totalProducts,
      icon: Package,
      color: "bg-indigo-50 text-indigo-600",
    },
    {
      title: "Pending Approvals",
      value: stats.pendingProducts,
      icon: Clock,
      color: "bg-amber-50 text-amber-600",
    },
    {
      title: "Total Orders",
      value: stats.totalOrders,
      icon: ShoppingBag,
      color: "bg-pink-50 text-pink-600",
    },
    {
      title: "Total Revenue",
      value: formatCurrency(stats.totalRevenue),
      icon: IndianRupee,
      color: "bg-green-50 text-green-600",
    },
  ];

  if (user?.role !== "admin") {
    return (
      <div className="flex min-h-screen items-center justify-center bg-gray-50">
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
        <div className="mb-9 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <p className="text-sm font-semibold text-orange-600">
              SHOPSPHERE ADMIN
            </p>
            <h1 className="mt-1 text-3xl font-bold text-gray-900">
              Dashboard Overview
            </h1>
            <p className="mt-2 text-gray-500">
              Monitor your marketplace performance and activity.
            </p>
          </div>

          <button
            onClick={fetchDashboard}
            disabled={loading}
            className="flex items-center justify-center gap-2 rounded-xl border border-gray-200 bg-white px-5 py-3 font-semibold text-gray-700 hover:bg-gray-100 disabled:opacity-50"
          >
            <RefreshCw size={17} />
            Refresh
          </button>
        </div>

        {error && (
          <div className="mb-6 rounded-xl bg-red-50 p-4 text-sm text-red-600">
            {error}
          </div>
        )}

        {loading ? (
          <div className="py-20 text-center text-gray-500">
            Loading dashboard...
          </div>
        ) : (
          <>
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {cards.map((card) => {
                const Icon = card.icon;

                return (
                  <div
                    key={card.title}
                    className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm"
                  >
                    <div className="flex items-center justify-between">
                      <div
                        className={`flex h-12 w-12 items-center justify-center rounded-xl ${card.color}`}
                      >
                        <Icon size={23} />
                      </div>
                    </div>

                    <p className="mt-5 text-sm font-medium text-gray-500">
                      {card.title}
                    </p>

                    <h2 className="mt-1 text-2xl font-bold text-gray-900">
                      {card.value}
                    </h2>
                  </div>
                );
              })}
            </div>

            <div className="mt-9 grid grid-cols-1 gap-6 lg:grid-cols-3">
              <div className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm lg:col-span-2">
                <div className="mb-6 flex items-center justify-between">
                  <h2 className="text-xl font-bold text-gray-900">
                    Recent Orders
                  </h2>
                  <span className="text-sm text-gray-400">
                    Latest 6 orders
                  </span>
                </div>

                {recentOrders.length === 0 ? (
                  <p className="py-10 text-center text-gray-500">
                    No orders available yet.
                  </p>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full min-w-137.5 text-left text-sm">
                      <thead>
                        <tr className="border-b border-gray-100 text-gray-500">
                          <th className="pb-3 font-medium">Order</th>
                          <th className="pb-3 font-medium">Customer</th>
                          <th className="pb-3 font-medium">Amount</th>
                          <th className="pb-3 font-medium">Status</th>
                        </tr>
                      </thead>

                      <tbody>
                        {recentOrders.map((order) => (
                          <tr
                            key={order._id}
                            className="border-b border-gray-50"
                          >
                            <td className="py-4 font-semibold text-gray-800">
                              {order.orderNumber}
                            </td>
                            <td className="py-4">
                              <p className="font-medium text-gray-800">
                                {order.customer?.name || "Customer"}
                              </p>
                              <p className="text-xs text-gray-400">
                                {order.customer?.email || ""}
                              </p>
                            </td>
                            <td className="py-4 font-semibold text-gray-800">
                              {formatCurrency(order.totalAmount)}
                            </td>
                            <td className="py-4">
                              <span className="rounded-full bg-gray-100 px-3 py-1 text-xs font-semibold capitalize text-gray-700">
                                {order.orderStatus}
                              </span>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>

              <div className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm">
                <h2 className="mb-5 text-xl font-bold text-gray-900">
                  Quick Actions
                </h2>

                <div className="space-y-3">
                  <Link
                    to="/admin/products"
                    className="flex items-center justify-between rounded-xl bg-orange-50 p-4 text-orange-700 transition hover:bg-orange-100"
                  >
                    <span className="font-semibold">
                      Product Approvals
                    </span>
                    <ArrowRight size={18} />
                  </Link>

                  <Link
                    to="/admin/seller-applications"
                    className="flex items-center justify-between rounded-xl bg-gray-50 p-4 text-gray-700 transition hover:bg-gray-100"
                  >
                    <span className="font-semibold">
                      Seller Applications
                    </span>
                    <ArrowRight size={18} />
                  </Link>
                </div>

                <div className="mt-6 rounded-xl bg-gray-50 p-4">
                  <p className="text-sm text-gray-500">
                    Marketplace revenue
                  </p>
                  <p className="mt-1 text-2xl font-bold text-gray-900">
                    {formatCurrency(stats.totalRevenue)}
                  </p>
                  <p className="mt-2 text-xs text-gray-400">
                    Excludes cancelled orders.
                  </p>
                </div>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
