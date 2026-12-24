
import { useEffect, useState } from "react";
import axios from "axios";
import {
  Check,
  X,
  Store,
  Clock,
  Loader2,
  RefreshCw,
} from "lucide-react";
import { useAuth } from "../context/AuthContext";

const API_URL = import.meta.env.VITE_API_URL;

interface Application {
  _id: string;
  storeName: string;
  businessDescription: string;
  phone: string;
  address: string;
  city: string;
  state: string;
  pincode: string;
  status: "pending" | "approved" | "rejected";
  createdAt: string;
  user?: {
    name: string;
    email: string;
  };
}

const AdminSellerApplicationsPage = () => {
  const { token, user } = useAuth();

  const [applications, setApplications] = useState<Application[]>([]);
  const [loading, setLoading] = useState(true);
  const [processingId, setProcessingId] = useState("");
  const [error, setError] = useState("");
  const [rejectionReasons, setRejectionReasons] = useState<
    Record<string, string>
  >({});

  const fetchApplications = async () => {
    if (!token) {
      setLoading(false);
      return;
    }

    setLoading(true);
    setError("");

    try {
      const response = await axios.get(
        `${API_URL}/sellers/applications`,
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );

      setApplications(response.data.applications ?? []);
    } catch (err) {
      if (axios.isAxiosError(err)) {
        setError(
          err.response?.data?.message || "Unable to load applications."
        );
      } else {
        setError("Something went wrong.");
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchApplications();
  }, [token]);

  const reviewApplication = async (
    id: string,
    status: "approved" | "rejected"
  ) => {
    const rejectionReason = rejectionReasons[id]?.trim() || "";

    if (status === "rejected" && !rejectionReason) {
      setError("Enter a rejection reason before rejecting an application.");
      return;
    }

    setProcessingId(id);
    setError("");

    try {
      await axios.patch(
        `${API_URL}/sellers/applications/${id}/review`,
        {
          status,
          ...(status === "rejected" ? { rejectionReason } : {}),
        },
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );

      await fetchApplications();
    } catch (err) {
      if (axios.isAxiosError(err)) {
        setError(
          err.response?.data?.message || "Unable to review application."
        );
      } else {
        setError("Something went wrong.");
      }
    } finally {
      setProcessingId("");
    }
  };

  if (user?.role !== "admin") {
    return (
      <div className="px-4 py-24 text-center">
        <h1 className="text-2xl font-bold text-gray-900">
          Access Restricted
        </h1>
        <p className="mt-2 text-gray-500">
          Only administrators can access this page.
        </p>
      </div>
    );
  }

  const pendingCount = applications.filter(
    (application) => application.status === "pending"
  ).length;

  if (loading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <Loader2 className="animate-spin text-orange-500" size={32} />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 px-4 py-10">
      <div className="mx-auto max-w-7xl">
        <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <p className="text-sm font-semibold text-orange-500">
              SHOPSPHERE ADMIN
            </p>
            <h1 className="mt-1 text-3xl font-bold text-gray-900">
              Seller Applications
            </h1>
            <p className="mt-2 text-gray-500">
              Review businesses requesting permission to sell on ShopSphere.
            </p>
          </div>

          <button
            onClick={fetchApplications}
            className="flex items-center justify-center gap-2 rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm font-semibold text-gray-700 hover:bg-gray-100"
          >
            <RefreshCw size={17} /> Refresh
          </button>
        </div>

        <div className="mb-8 grid gap-4 sm:grid-cols-3">
          <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
            <div className="flex items-center justify-between">
              <span className="text-sm text-gray-500">Total applications</span>
              <Store className="text-orange-500" />
            </div>
            <p className="mt-3 text-3xl font-bold">{applications.length}</p>
          </div>

          <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
            <div className="flex items-center justify-between">
              <span className="text-sm text-gray-500">Awaiting review</span>
              <Clock className="text-amber-500" />
            </div>
            <p className="mt-3 text-3xl font-bold">{pendingCount}</p>
          </div>

          <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
            <div className="flex items-center justify-between">
              <span className="text-sm text-gray-500">Approved sellers</span>
              <Check className="text-green-500" />
            </div>
            <p className="mt-3 text-3xl font-bold">
              {applications.filter((item) => item.status === "approved").length}
            </p>
          </div>
        </div>

        {error && (
          <div className="mb-5 rounded-xl bg-red-50 p-4 text-sm text-red-700">
            {error}
          </div>
        )}

        {applications.length === 0 ? (
          <div className="rounded-2xl border border-gray-100 bg-white p-12 text-center">
            <Store className="mx-auto mb-4 text-gray-300" size={42} />
            <h2 className="text-xl font-semibold">No applications yet</h2>
            <p className="mt-2 text-gray-500">
              New seller applications will appear here.
            </p>
          </div>
        ) : (
          <div className="space-y-5">
            {applications.map((application) => (
              <div
                key={application._id}
                className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm"
              >
                <div className="flex flex-col justify-between gap-3 sm:flex-row">
                  <div>
                    <h2 className="text-xl font-bold text-gray-900">
                      {application.storeName}
                    </h2>
                    <p className="mt-1 text-sm text-gray-500">
                      {application.user?.name || "Unknown applicant"} ·{" "}
                      {application.user?.email || "No email"}
                    </p>
                  </div>

                  <span
                    className={`h-fit w-fit rounded-full px-3 py-1 text-xs font-semibold ${
                      application.status === "pending"
                        ? "bg-amber-50 text-amber-700"
                        : application.status === "approved"
                        ? "bg-green-50 text-green-700"
                        : "bg-red-50 text-red-700"
                    }`}
                  >
                    {application.status.toUpperCase()}
                  </span>
                </div>

                <p className="mt-5 leading-7 text-gray-600">
                  {application.businessDescription}
                </p>

                <div className="mt-5 grid gap-4 rounded-xl bg-gray-50 p-4 text-sm sm:grid-cols-2">
                  <div>
                    <p className="text-gray-400">Phone</p>
                    <p className="mt-1 font-medium">{application.phone}</p>
                  </div>
                  <div>
                    <p className="text-gray-400">Address</p>
                    <p className="mt-1 font-medium">
                      {application.address}, {application.city},{" "}
                      {application.state} - {application.pincode}
                    </p>
                  </div>
                  <div>
                    <p className="text-gray-400">Applied on</p>
                    <p className="mt-1 font-medium">
                      {new Date(application.createdAt).toLocaleDateString()}
                    </p>
                  </div>
                </div>

                {application.status === "pending" && (
                  <div className="mt-5 border-t border-gray-100 pt-5">
                    <label className="mb-2 block text-sm font-medium text-gray-700">
                      Rejection reason (required only when rejecting)
                    </label>

                    <textarea
                      rows={2}
                      value={rejectionReasons[application._id] || ""}
                      onChange={(e) =>
                        setRejectionReasons((previous) => ({
                          ...previous,
                          [application._id]: e.target.value,
                        }))
                      }
                      placeholder="Explain what the applicant needs to correct..."
                      className="w-full rounded-xl border border-gray-200 px-4 py-3 outline-none focus:border-orange-500"
                    />

                    <div className="mt-4 flex flex-wrap gap-3">
                      <button
                        disabled={processingId === application._id}
                        onClick={() =>
                          reviewApplication(application._id, "approved")
                        }
                        className="flex items-center gap-2 rounded-xl bg-green-600 px-5 py-3 text-sm font-semibold text-white hover:bg-green-700 disabled:opacity-50"
                      >
                        <Check size={17} />
                        Approve Seller
                      </button>

                      <button
                        disabled={processingId === application._id}
                        onClick={() =>
                          reviewApplication(application._id, "rejected")
                        }
                        className="flex items-center gap-2 rounded-xl bg-red-50 px-5 py-3 text-sm font-semibold text-red-600 hover:bg-red-100 disabled:opacity-50"
                      >
                        <X size={17} />
                        Reject Application
                      </button>

                      {processingId === application._id && (
                        <Loader2 className="animate-spin self-center text-orange-500" />
                      )}
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default AdminSellerApplicationsPage;
