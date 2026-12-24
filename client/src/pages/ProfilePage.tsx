
import { useEffect, useState } from "react";
import { UserRound, Mail, ShieldCheck } from "lucide-react";
import axios from "axios";
import { useAuth } from "../context/AuthContext";

const API_URL = import.meta.env.VITE_API_URL;

interface Profile {
  id: string;
  name: string;
  email: string;
  role: string;
  createdAt: string;
}

function ProfilePage() {
  const { token,  logout } = useAuth();
  const [profile, setProfile] = useState<Profile | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchProfile = async () => {
      if (!token) {
        setError("Please log in to view your profile.");
        setLoading(false);
        return;
      }

      try {
        const response = await axios.get(`${API_URL}/auth/me`, {
          headers: { Authorization: `Bearer ${token}` },
        });

        setProfile(response.data.user);
      } catch (err) {
        if (axios.isAxiosError(err) && err.response?.status === 401) {
          logout();
          setError("Your session expired. Please log in again.");
        } else {
          setError("Unable to load your profile.");
        }
      } finally {
        setLoading(false);
      }
    };

    fetchProfile();
  }, [token]);

  if (loading) {
    return <div className="py-24 text-center text-gray-500">Loading profile...</div>;
  }

  if (error || !profile) {
    return (
      <div className="mx-auto max-w-xl py-24 text-center">
        <p className="text-red-500">{error || "Profile unavailable."}</p>
      </div>
    );
  }

  return (
    <main className="min-h-screen bg-gray-50 px-4 py-12 sm:px-6">
      <div className="mx-auto max-w-4xl">
        <p className="text-sm font-bold uppercase tracking-widest text-orange-500">
          Your account
        </p>
        <h1 className="mt-2 text-3xl font-extrabold text-gray-900">
          My Profile
        </h1>

        <section className="mt-8 overflow-hidden rounded-3xl bg-white shadow-sm">
          <div className="bg-gray-900 px-8 py-10 text-white">
            <div className="flex items-center gap-5">
              <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-orange-500">
                <UserRound size={34} />
              </div>
              <div>
                <h2 className="text-2xl font-bold">{profile.name}</h2>
                <p className="mt-1 text-sm text-gray-300">{profile.email}</p>
              </div>
            </div>
          </div>

          <div className="grid gap-6 p-8 sm:grid-cols-2">
            <div className="rounded-2xl bg-gray-50 p-5">
              <Mail className="text-orange-500" />
              <p className="mt-3 text-sm text-gray-400">Email address</p>
              <p className="mt-1 font-semibold text-gray-900">{profile.email}</p>
            </div>

            <div className="rounded-2xl bg-gray-50 p-5">
              <ShieldCheck className="text-orange-500" />
              <p className="mt-3 text-sm text-gray-400">Account type</p>
              <p className="mt-1 font-semibold capitalize text-gray-900">
                {profile.role}
              </p>
            </div>

            <div className="rounded-2xl bg-gray-50 p-5 sm:col-span-2">
              <p className="text-sm text-gray-400">Member since</p>
              <p className="mt-1 font-semibold text-gray-900">
                {new Date(profile.createdAt).toLocaleDateString("en-IN", {
                  day: "numeric",
                  month: "long",
                  year: "numeric",
                })}
              </p>
            </div>
          </div>

          <div className="flex justify-end border-t border-gray-100 p-6">
            <button
              onClick={logout}
              className="rounded-xl border border-red-100 px-5 py-3 font-semibold text-red-500 transition hover:bg-red-50"
            >
              Sign Out
            </button>
          </div>
        </section>
      </div>
    </main>
  );
}

export default ProfilePage;
