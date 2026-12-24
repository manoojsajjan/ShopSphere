
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Package } from "lucide-react";
import axios from "axios";
import { useAuth } from "../context/AuthContext";

const API_URL = import.meta.env.VITE_API_URL;

type FulfillmentStatus =
  | "placed"
  | "processing"
  | "shipped"
  | "delivered"
  | "cancelled";

interface Order {
  _id: string;
  orderNumber: string;
  totalAmount: number;
  orderStatus?: string;
  paymentStatus?: string;
  paymentMethod?: string;
  createdAt: string;
  items: {
    name: string;
    image: string;
    quantity: number;
    price: number;
    fulfillmentStatus?: FulfillmentStatus;
  }[];
}

const deliverySteps: FulfillmentStatus[] = [
  "placed",
  "processing",
  "shipped",
  "delivered",
];

function MyOrdersPage() {
  const { token, logout } = useAuth();

  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchOrders = async () => {
      if (!token) {
        setError("Please log in to view your orders.");
        setLoading(false);
        return;
      }

      try {
        setLoading(true);
        setError("");

        const response = await axios.get(
          `${API_URL}/orders/my-orders`,
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }
        );

        if (!Array.isArray(response.data.orders)) {
          throw new Error("Invalid orders response from server.");
        }

        setOrders(response.data.orders);
      } catch (err) {
        if (axios.isAxiosError(err) && err.response?.status === 401) {
          logout();
          setError("Your session expired. Please log in again.");
        } else {
          console.error("My orders error:", err);

          setError(
            axios.isAxiosError(err)
              ? err.response?.data?.message || "Unable to load your orders."
              : "Unable to load your orders."
          );
        }
      } finally {
        setLoading(false);
      }
    };

    fetchOrders();
  }, [token, logout]);

  if (loading) {
    return (
      <div className="py-24 text-center text-gray-500">
        Loading your orders...
      </div>
    );
  }

  return (
    <main className="min-h-screen bg-gray-50 px-4 py-12 sm:px-6">
      <div className="mx-auto max-w-5xl">
        <p className="text-sm font-bold uppercase tracking-widest text-orange-500">
          Your purchases
        </p>

        <h1 className="mt-2 text-3xl font-extrabold text-gray-900">
          My Orders
        </h1>

        {error ? (
          <div className="mt-8 rounded-xl bg-red-50 p-5 text-red-600">
            {error}
          </div>
        ) : orders.length === 0 ? (
          <div className="mt-8 rounded-3xl bg-white px-6 py-16 text-center shadow-sm">
            <Package size={45} className="mx-auto text-orange-500" />

            <h2 className="mt-5 text-xl font-bold">
              No orders yet
            </h2>

            <p className="mt-2 text-gray-500">
              Your purchases will appear here.
            </p>

            <Link
              to="/products"
              className="mt-6 inline-flex rounded-xl bg-orange-500 px-6 py-3 font-semibold text-white hover:bg-orange-600"
            >
              Start Shopping
            </Link>
          </div>
        ) : (
          <div className="mt-8 space-y-5">
            <p className="text-sm text-gray-500">
              You have {orders.length} order(s).
            </p>

            {orders.map((order) => (
              <article
                key={order._id}
                className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm"
              >
                <div className="flex flex-wrap items-center justify-between gap-4 border-b border-gray-100 pb-5">
                  <div>
                    <p className="text-xs text-gray-400">
                      Order number
                    </p>

                    <p className="mt-1 font-bold text-gray-900">
                      {order.orderNumber}
                    </p>

                    <p className="mt-1 text-xs text-gray-400">
                      {new Date(order.createdAt).toLocaleDateString("en-IN")}
                    </p>
                  </div>

                  <span className="rounded-full bg-orange-50 px-4 py-2 text-xs font-bold capitalize text-orange-600">
                    {order.orderStatus || "Placed"}
                  </span>
                </div>

                <div className="mt-5 space-y-6">
                  {order.items?.map((item, index) => {
                    const currentStatus = item.fulfillmentStatus || "placed";
                    const currentIndex = deliverySteps.indexOf(currentStatus);

                    return (
                      <div
                        key={`${order._id}-${index}`}
                        className="flex flex-wrap items-start gap-4"
                      >
                        <img
                          src={item.image || ""}
                          alt={item.name}
                          className="h-16 w-16 rounded-xl bg-gray-50 object-cover"
                        />

                        <div className="min-w-0 flex-1">
                          <p className="text-sm font-semibold text-gray-900">
                            {item.name}
                          </p>

                          <p className="mt-1 text-xs text-gray-400">
                            Qty: {item.quantity} × ₹
                            {item.price.toLocaleString("en-IN")}
                          </p>

                          {currentStatus === "cancelled" ? (
                            <p className="mt-3 text-sm font-semibold text-red-600">
                              This item has been cancelled.
                            </p>
                          ) : (
                            <div className="mt-4">
                              <p className="mb-3 text-xs font-bold uppercase tracking-wide text-gray-500">
                                Delivery progress
                              </p>

                              <div className="flex flex-wrap items-center gap-x-3 gap-y-3">
                                {deliverySteps.map((status, stepIndex) => {
                                  const completed = stepIndex <= currentIndex;

                                  return (
                                    <div
                                      key={status}
                                      className="flex items-center gap-2"
                                    >
                                      <span
                                        className={`flex h-6 w-6 items-center justify-center rounded-full text-xs font-bold text-white ${
                                          completed
                                            ? "bg-green-500"
                                            : "bg-gray-200 text-gray-500"
                                        }`}
                                      >
                                        {completed ? "✓" : stepIndex + 1}
                                      </span>

                                      <span
                                        className={`text-xs capitalize ${
                                          completed
                                            ? "font-semibold text-green-600"
                                            : "text-gray-400"
                                        }`}
                                      >
                                        {status}
                                      </span>
                                    </div>
                                  );
                                })}
                              </div>
                            </div>
                          )}
                        </div>

                        <p className="text-sm font-bold">
                          ₹
                          {(item.price * item.quantity).toLocaleString("en-IN")}
                        </p>
                      </div>
                    );
                  })}
                </div>

                <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-gray-100 pt-5">
                  <div>
                    <p className="text-xs text-gray-400">
                      Total amount
                    </p>

                    <p className="mt-1 text-xl font-extrabold text-gray-900">
                      ₹{order.totalAmount.toLocaleString("en-IN")}
                    </p>
                  </div>

                  <div className="text-right">
                    <p className="text-xs font-semibold capitalize text-gray-500">
                      Payment: {order.paymentStatus || "Pending"}
                    </p>

                    <p className="mt-1 text-xs capitalize text-gray-400">
                      Method: {order.paymentMethod || "COD"}
                    </p>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>
    </main>
  );
}

export default MyOrdersPage;
