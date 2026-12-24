
import { useCallback, useEffect, useState } from "react";
import axios from "axios";
import {
  Users,
  Search,
  RefreshCw,
  ShieldCheck,
  UserRound,
  Store,
  Ban,
  CheckCircle,
  AlertCircle,
} from "lucide-react";
import { useAuth } from "../context/AuthContext";

const API_URL = import.meta.env.VITE_API_URL;

type UserRole = "customer" | "seller" | "admin";

interface AdminUser {
  _id: string;
  name: string;
  email: string;
  role: UserRole;
  isActive?: boolean;
  createdAt?: string;
}

const AdminUsersPage = () => {
  const { token } = useAuth();

  const [users, setUsers] = useState<AdminUser[]>([]);
  const [search, setSearch] = useState("");
  const [role, setRole] = useState("all");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [updatingId, setUpdatingId] = useState<string | null>(null);

  const fetchUsers = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const response = await axios.get(`${API_URL}/admin/users`, {
        params: {
          search: search.trim() || undefined,
          role: role === "all" ? undefined : role,
        },
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      setUsers(response.data.users || []);
    } catch (err) {
      console.error("Fetch users error:", err);
      setError("Unable to load users. Please try again.");
    } finally {
      setLoading(false);
    }
  }, [token, search, role]);

  useEffect(() => {
    if (token) {
      fetchUsers();
    }
  }, [token, fetchUsers]);

  const updateStatus = async (user: AdminUser) => {
    const newStatus = user.isActive === false;

    const confirmed = window.confirm(
      newStatus
        ? `Unblock ${user.name}'s account?`
        : `Block ${user.name}'s account?`
    );

    if (!confirmed) return;

    try {
      setUpdatingId(user._id);

      const response = await axios.patch(
        `${API_URL}/admin/users/${user._id}/status`,
        { isActive: newStatus },
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      setUsers((previous) =>
        previous.map((item) =>
          item._id === user._id
            ? { ...item, isActive: response.data.user.isActive }
            : item
        )
      );
    } catch (err: any) {
      console.error("Update user error:", err);
      alert(
        err.response?.data?.message ||
          "Unable to update account status."
      );
    } finally {
      setUpdatingId(null);
    }
  };

  const customerCount = users.filter(
    (user) => user.role === "customer"
  ).length;

  const sellerCount = users.filter(
    (user) => user.role === "seller"
  ).length;

  const blockedCount = users.filter(
    (user) => user.isActive === false
  ).length;

  const roleStyles: Record<UserRole, string> = {
    customer: "bg-blue-100 text-blue-700",
    seller: "bg-purple-100 text-purple-700",
    admin: "bg-orange-100 text-orange-700",
  };

  return (
    <div className="min-h-screen bg-gray-50 px-4 py-8 md:px-8">
      <div className="max-w-7xl mx-auto">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-8">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">
              User Management
            </h1>
            <p className="text-gray-500 mt-1">
              Manage customers, sellers and account access.
            </p>
          </div>

          <button
            onClick={fetchUsers}
            className="flex items-center justify-center gap-2 px-4 py-2.5 bg-white border border-gray-200 rounded-lg hover:bg-gray-100 transition"
          >
            <RefreshCw size={17} />
            Refresh
          </button>
        </div>

        {/* Statistics */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          <div className="bg-white p-5 rounded-xl border border-gray-100">
            <div className="flex items-center gap-3">
              <div className="p-3 rounded-lg bg-orange-100 text-orange-600">
                <Users size={22} />
              </div>
              <div>
                <p className="text-sm text-gray-500">Total Users</p>
                <h2 className="text-2xl font-bold">{users.length}</h2>
              </div>
            </div>
          </div>

          <div className="bg-white p-5 rounded-xl border border-gray-100">
            <div className="flex items-center gap-3">
              <div className="p-3 rounded-lg bg-blue-100 text-blue-600">
                <UserRound size={22} />
              </div>
              <div>
                <p className="text-sm text-gray-500">Customers</p>
                <h2 className="text-2xl font-bold">{customerCount}</h2>
              </div>
            </div>
          </div>

          <div className="bg-white p-5 rounded-xl border border-gray-100">
            <div className="flex items-center gap-3">
              <div className="p-3 rounded-lg bg-purple-100 text-purple-600">
                <Store size={22} />
              </div>
              <div>
                <p className="text-sm text-gray-500">Sellers</p>
                <h2 className="text-2xl font-bold">{sellerCount}</h2>
              </div>
            </div>
          </div>

          <div className="bg-white p-5 rounded-xl border border-gray-100">
            <div className="flex items-center gap-3">
              <div className="p-3 rounded-lg bg-red-100 text-red-600">
                <Ban size={22} />
              </div>
              <div>
                <p className="text-sm text-gray-500">Blocked Accounts</p>
                <h2 className="text-2xl font-bold">{blockedCount}</h2>
              </div>
            </div>
          </div>
        </div>

        {/* Search and filters */}
        <div className="bg-white rounded-xl border border-gray-100 p-4 mb-6">
          <div className="flex flex-col md:flex-row gap-4">
            <div className="relative flex-1">
              <Search
                size={19}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
              />
              <input
                type="text"
                placeholder="Search by name or email..."
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                className="w-full pl-10 pr-4 py-3 border border-gray-200 rounded-lg outline-none focus:ring-2 focus:ring-orange-200 focus:border-orange-400"
              />
            </div>

            <select
              value={role}
              onChange={(event) => setRole(event.target.value)}
              className="md:w-52 px-4 py-3 border border-gray-200 rounded-lg outline-none focus:ring-2 focus:ring-orange-200"
            >
              <option value="all">All Roles</option>
              <option value="customer">Customers</option>
              <option value="seller">Sellers</option>
              <option value="admin">Admins</option>
            </select>
          </div>
        </div>

        {/* Error */}
        {error && (
          <div className="bg-red-50 text-red-700 p-4 rounded-lg mb-5 flex items-center gap-2">
            <AlertCircle size={20} />
            <span>{error}</span>
            <button
              onClick={fetchUsers}
              className="ml-auto underline font-semibold"
            >
              Retry
            </button>
          </div>
        )}

        {/* Users table */}
        <div className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden">
          <div className="p-5 border-b border-gray-100">
            <h2 className="font-bold text-lg text-gray-900">
              Registered Users
            </h2>
            <p className="text-sm text-gray-500 mt-1">
              {users.length} user(s) found
            </p>
          </div>

          {loading ? (
            <div className="py-16 text-center">
              <RefreshCw className="animate-spin mx-auto text-orange-500" size={30} />
              <p className="text-gray-500 mt-3">Loading users...</p>
            </div>
          ) : !error && users.length === 0 ? (
            <div className="py-16 text-center">
              <Users size={42} className="mx-auto text-gray-300" />
              <h3 className="font-semibold text-gray-800 mt-3">
                No users found
              </h3>
              <p className="text-sm text-gray-500 mt-1">
                Try changing your search or role filter.
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left min-w-187.5">
                <thead className="bg-gray-50 text-gray-500 text-xs uppercase">
                  <tr>
                    <th className="px-5 py-4">User</th>
                    <th className="px-5 py-4">Role</th>
                    <th className="px-5 py-4">Joined</th>
                    <th className="px-5 py-4">Status</th>
                    <th className="px-5 py-4">Action</th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-gray-100">
                  {users.map((user) => (
                    <tr key={user._id} className="hover:bg-gray-50">
                      <td className="px-5 py-4">
                        <p className="font-semibold text-gray-900">
                          {user.name}
                        </p>
                        <p className="text-sm text-gray-500">
                          {user.email}
                        </p>
                      </td>

                      <td className="px-5 py-4">
                        <span className={`text-xs font-semibold capitalize px-3 py-1.5 rounded-full ${roleStyles[user.role]}`}>
                          {user.role}
                        </span>
                      </td>

                      <td className="px-5 py-4 text-sm text-gray-600">
                        {user.createdAt
                          ? new Date(user.createdAt).toLocaleDateString()
                          : "—"}
                      </td>

                      <td className="px-5 py-4">
                        <span className={`inline-flex items-center gap-1.5 text-xs font-semibold px-3 py-1.5 rounded-full ${
                          user.isActive === false
                            ? "bg-red-100 text-red-700"
                            : "bg-green-100 text-green-700"
                        }`}>
                          {user.isActive === false ? (
                            <Ban size={13} />
                          ) : (
                            <CheckCircle size={13} />
                          )}
                          {user.isActive === false ? "Blocked" : "Active"}
                        </span>
                      </td>

                      <td className="px-5 py-4">
                        {user.role === "admin" ? (
                          <span className="text-xs text-gray-400 flex items-center gap-1">
                            <ShieldCheck size={15} />
                            Protected
                          </span>
                        ) : (
                          <button
                            disabled={updatingId === user._id}
                            onClick={() => updateStatus(user)}
                            className={`px-3 py-2 rounded-lg text-xs font-semibold transition disabled:opacity-50 ${
                              user.isActive === false
                                ? "bg-green-100 text-green-700 hover:bg-green-200"
                                : "bg-red-100 text-red-700 hover:bg-red-200"
                            }`}
                          >
                            {updatingId === user._id
                              ? "Updating..."
                              : user.isActive === false
                              ? "Unblock"
                              : "Block"}
                          </button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default AdminUsersPage;
