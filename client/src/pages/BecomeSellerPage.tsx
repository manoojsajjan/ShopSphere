
import { useEffect, useState } from "react";
import axios from "axios";
import {
  Store,
  CheckCircle,
  Clock,
  XCircle,
  Loader2,
} from "lucide-react";
import { useAuth } from "../context/AuthContext";

const API_URL = import.meta.env.VITE_API_URL;

interface SellerApplication {
  _id: string;
  storeName: string;
  businessDescription: string;
  status: "pending" | "approved" | "rejected";
  rejectionReason?: string;
}

const initialForm = {
  storeName: "",
  businessDescription: "",
  phone: "",
  address: "",
  city: "",
  state: "",
  pincode: "",
};

const BecomeSellerPage = () => {
  const { token, user } = useAuth();

  const [form, setForm] = useState(initialForm);
  const [application, setApplication] =
    useState<SellerApplication | null>(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const fetchApplication = async () => {
    if (!token) {
      setLoading(false);
      return;
    }

    try {
      const response = await axios.get(
        `${API_URL}/sellers/my-application`,
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );

      setApplication(response.data.application ?? null);
    } catch (err) {
      console.error("Application fetch failed:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchApplication();
  }, [token]);

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setSuccess("");

    if (!token) {
      setError("Please log in before applying.");
      return;
    }

    setSubmitting(true);

    try {
      const response = await axios.post(
        `${API_URL}/sellers/apply`,
        form,
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );

      setApplication(response.data.application);
      setForm(initialForm);
      setSuccess("Your seller application was submitted successfully!");
    } catch (err) {
      if (axios.isAxiosError(err)) {
        setError(
          err.response?.data?.message || "Unable to submit application."
        );
      } else {
        setError("Something went wrong. Please try again.");
      }
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <Loader2 className="animate-spin text-orange-500" size={32} />
      </div>
    );
  }

  if (!token) {
    return (
      <div className="mx-auto max-w-xl px-4 py-24 text-center">
        <Store className="mx-auto mb-4 text-orange-500" size={48} />
        <h1 className="text-2xl font-bold">Become a ShopSphere Seller</h1>
        <p className="mt-3 text-gray-500">
          Please log in to submit your seller application.
        </p>
      </div>
    );
  }

  if (user?.role === "seller") {
    return (
      <div className="mx-auto max-w-xl px-4 py-24 text-center">
        <CheckCircle className="mx-auto mb-4 text-green-500" size={48} />
        <h1 className="text-2xl font-bold">You're a ShopSphere Seller!</h1>
        <p className="mt-3 text-gray-500">
          Your seller account is active. You can access your seller dashboard.
        </p>
      </div>
    );
  }

  const statusStyles = {
    pending: {
      icon: <Clock size={30} />,
      title: "Application Under Review",
      description: "Our admin team will review your application.",
      color: "text-amber-600 bg-amber-50",
    },
    approved: {
      icon: <CheckCircle size={30} />,
      title: "Application Approved",
      description: "Congratulations! Your seller application was approved.",
      color: "text-green-600 bg-green-50",
    },
    rejected: {
      icon: <XCircle size={30} />,
      title: "Application Rejected",
      description: "Please review the reason below and apply again.",
      color: "text-red-600 bg-red-50",
    },
  };

  if (application?.status === "pending" ||
      application?.status === "approved") {
    const status = statusStyles[application.status];

    return (
      <div className="mx-auto max-w-2xl px-4 py-20">
        <div className="rounded-3xl border border-gray-100 bg-white p-8 text-center shadow-sm">
          <div className={`mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-full ${status.color}`}>
            {status.icon}
          </div>
          <h1 className="text-2xl font-bold text-gray-900">
            {status.title}
          </h1>
          <p className="mt-3 text-gray-500">{status.description}</p>
          <div className="mt-6 rounded-xl bg-gray-50 p-4 text-left">
            <p className="text-sm text-gray-500">Store name</p>
            <p className="mt-1 font-semibold">{application.storeName}</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 px-4 py-12">
      <div className="mx-auto grid max-w-6xl gap-10 lg:grid-cols-2">
        <div className="flex flex-col justify-center">
          <span className="mb-4 flex w-fit items-center gap-2 rounded-full bg-orange-100 px-4 py-2 text-sm font-semibold text-orange-600">
            <Store size={16} /> ShopSphere Partners
          </span>

          <h1 className="text-4xl font-bold leading-tight text-gray-900 md:text-5xl">
            Start selling with{" "}
            <span className="text-orange-500">ShopSphere.</span>
          </h1>

          <p className="mt-5 max-w-lg leading-7 text-gray-500">
            Bring your products online, reach more customers, and manage
            your store from one simple seller dashboard.
          </p>

          <div className="mt-8 space-y-4 text-gray-700">
            {[
              "Create and manage your product catalogue",
              "Track orders and inventory",
              "Grow your business with more customers",
            ].map((item) => (
              <div key={item} className="flex items-center gap-3">
                <CheckCircle className="text-green-500" size={20} />
                <span>{item}</span>
              </div>
            ))}
          </div>
        </div>

        <form
          onSubmit={handleSubmit}
          className="rounded-3xl border border-gray-100 bg-white p-6 shadow-sm md:p-8"
        >
          <h2 className="text-2xl font-bold text-gray-900">
            Seller Application
          </h2>
          <p className="mb-6 mt-2 text-sm text-gray-500">
            Enter your business details to get started.
          </p>

          {error && (
            <p className="mb-4 rounded-lg bg-red-50 p-3 text-sm text-red-600">
              {error}
            </p>
          )}

          {success && (
            <p className="mb-4 rounded-lg bg-green-50 p-3 text-sm text-green-700">
              {success}
            </p>
          )}

          <div className="space-y-4">
            {[
              { name: "storeName", label: "Store Name", placeholder: "e.g. Tech World" },
              { name: "phone", label: "Phone Number", placeholder: "10-digit mobile number" },
              { name: "address", label: "Business Address", placeholder: "Street and building" },
              { name: "city", label: "City", placeholder: "Your city" },
              { name: "state", label: "State", placeholder: "Your state" },
              { name: "pincode", label: "PIN Code", placeholder: "6-digit PIN code" },
            ].map((field) => (
              <div key={field.name}>
                <label className="mb-1.5 block text-sm font-medium text-gray-700">
                  {field.label}
                </label>
                <input
                  required
                  name={field.name}
                  value={form[field.name as keyof typeof form]}
                  onChange={handleChange}
                  placeholder={field.placeholder}
                  className="w-full rounded-xl border border-gray-200 px-4 py-3 outline-none transition focus:border-orange-500 focus:ring-2 focus:ring-orange-100"
                />
              </div>
            ))}

            <div>
              <label className="mb-1.5 block text-sm font-medium text-gray-700">
                Business Description
              </label>
              <textarea
                required
                name="businessDescription"
                value={form.businessDescription}
                onChange={handleChange}
                rows={4}
                placeholder="Tell us about your business and products..."
                className="w-full resize-none rounded-xl border border-gray-200 px-4 py-3 outline-none transition focus:border-orange-500 focus:ring-2 focus:ring-orange-100"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="mt-6 flex w-full items-center justify-center gap-2 rounded-xl bg-orange-500 py-3.5 font-semibold text-white transition hover:bg-orange-600 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {submitting && <Loader2 className="animate-spin" size={18} />}
            {submitting ? "Submitting..." : "Submit Application"}
          </button>
        </form>
      </div>
    </div>
  );
};

export default BecomeSellerPage;
