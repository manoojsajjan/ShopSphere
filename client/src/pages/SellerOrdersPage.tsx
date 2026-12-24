
import { useCallback, useEffect, useState } from "react";
import axios from "axios";
import {
  Package,
  MapPin,
  User,
  Phone,
  Mail,
  Truck,
  CheckCircle,
  Clock,
  RefreshCw,
  AlertCircle,
} from "lucide-react";
import { useAuth } from "../context/AuthContext";

const API_URL = import.meta.env.VITE_API_URL;

type FulfillmentStatus =
  | "placed"
  | "processing"
  | "shipped"
  | "delivered"
  | "cancelled";

interface SellerOrderItem {
  _id: string;
  product: string;
  name: string;
  image: string;
  price: number;
  quantity: number;
  fulfillmentStatus: FulfillmentStatus;
}

interface SellerOrder {
  _id: string;
  orderNumber: string;
  customer: {
    name: string;
    email: string;
    phone: string;
  };
  shippingAddress: {
    address: string;
    city: string;
    state: string;
    pincode: string;
  };
  items: SellerOrderItem[];
  createdAt: string;
}

const nextStatus: Partial<
  Record<FulfillmentStatus, FulfillmentStatus>
> = {
  placed: "processing",
  processing: "shipped",
  shipped: "delivered",
};

const statusStyles: Record<FulfillmentStatus, string> = {
  placed: "bg-yellow-100 text-yellow-700",
  processing: "bg-blue-100 text-blue-700",
  shipped: "bg-purple-100 text-purple-700",
  delivered: "bg-green-100 text-green-700",
  cancelled: "bg-red-100 text-red-700",
};

const SellerOrdersPage = () => {
  const { token } = useAuth();

  const [orders, setOrders] = useState<SellerOrder[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [updatingItem, setUpdatingItem] = useState<string | null>(null);

  const fetchOrders = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const response = await axios.get(
        `${API_URL}/orders/seller`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      setOrders(response.data.orders || []);
    } catch (err) {
      console.error("Seller orders error:", err);
      setError(
        "Unable to load orders. Please try again."
      );
    } finally {
      setLoading(false);
    }
  }, [token]);

  useEffect(() => {
    if (token) {
      fetchOrders();
    }
  }, [token, fetchOrders]);

  const updateStatus = async (
    orderId: string,
    itemId: string,
    status: FulfillmentStatus
  ) => {
    try {
      setUpdatingItem(itemId);

      await axios.patch(
        `${API_URL}/orders/seller/${orderId}/items/${itemId}/status`,
        { status },
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      setOrders((previousOrders) =>
        previousOrders.map((order) =>
          order._id === orderId
            ? {
                ...order,
                items: order.items.map((item) =>
                  item._id === itemId
                    ? { ...item, fulfillmentStatus: status }
                    : item
                ),
              }
            : order
        )
      );
    } catch (err: any) {
      console.error("Status update error:", err);

      alert(
        err.response?.data?.message ||
          "Unable to update order status."
      );
    } finally {
      setUpdatingItem(null);
    }
  };

  const totalItems = orders.reduce(
    (total, order) => total + order.items.length,
    0
  );

  const pendingItems = orders.reduce(
    (total, order) =>
      total +
      order.items.filter(
        (item) =>
          item.fulfillmentStatus !== "delivered" &&
          item.fulfillmentStatus !== "cancelled"
      ).length,
    0
  );

  const deliveredItems = orders.reduce(
    (total, order) =>
      total +
      order.items.filter(
        (item) => item.fulfillmentStatus === "delivered"
      ).length,
    0
  );

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <RefreshCw className="w-8 h-8 text-orange-500 animate-spin mx-auto" />
          <p className="mt-3 text-gray-500">
            Loading your orders...
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 px-4 py-8 md:px-8">
      <div className="max-w-7xl mx-auto">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-8">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">
              Seller Orders
            </h1>
            <p className="text-gray-500 mt-1">
              Manage and track your product deliveries.
            </p>
          </div>

          <button
            onClick={fetchOrders}
            className="flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg border border-gray-200 bg-white hover:bg-gray-100 transition"
          >
            <RefreshCw size={17} />
            Refresh Orders
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8">
          <div className="bg-white rounded-xl border border-gray-100 p-5">
            <div className="flex items-center gap-3">
              <div className="p-3 bg-orange-100 rounded-lg text-orange-600">
                <Package size={22} />
              </div>
              <div>
                <p className="text-sm text-gray-500">
                  Total Items
                </p>
                <h2 className="text-2xl font-bold">
                  {totalItems}
                </h2>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-xl border border-gray-100 p-5">
            <div className="flex items-center gap-3">
              <div className="p-3 bg-blue-100 rounded-lg text-blue-600">
                <Clock size={22} />
              </div>
              <div>
                <p className="text-sm text-gray-500">
                  Active Items
                </p>
                <h2 className="text-2xl font-bold">
                  {pendingItems}
                </h2>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-xl border border-gray-100 p-5">
            <div className="flex items-center gap-3">
              <div className="p-3 bg-green-100 rounded-lg text-green-600">
                <CheckCircle size={22} />
              </div>
              <div>
                <p className="text-sm text-gray-500">
                  Delivered Items
                </p>
                <h2 className="text-2xl font-bold">
                  {deliveredItems}
                </h2>
              </div>
            </div>
          </div>
        </div>

        {error && (
          <div className="mb-6 p-4 bg-red-50 text-red-700 rounded-lg flex items-center gap-2">
            <AlertCircle size={20} />
            {error}
            <button
              onClick={fetchOrders}
              className="ml-auto font-semibold underline"
            >
              Retry
            </button>
          </div>
        )}

        {!error && orders.length === 0 ? (
          <div className="bg-white rounded-xl border border-gray-100 p-12 text-center">
            <Package
              size={48}
              className="mx-auto text-gray-300"
            />
            <h2 className="text-xl font-semibold mt-4">
              No orders yet
            </h2>
            <p className="text-gray-500 mt-2">
              Orders containing your approved products will appear here.
            </p>
          </div>
        ) : (
          <div className="space-y-6">
            {orders.map((order) => (
              <div
                key={order._id}
                className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden"
              >
                <div className="p-5 border-b border-gray-100 flex flex-col md:flex-row md:items-center md:justify-between gap-3">
                  <div>
                    <p className="text-sm text-gray-500">
                      Order Number
                    </p>
                    <h3 className="font-bold text-gray-900">
                      {order.orderNumber}
                    </h3>
                    <p className="text-xs text-gray-400 mt-1">
                      {new Date(order.createdAt).toLocaleString()}
                    </p>
                  </div>

                  <div className="text-sm text-gray-600">
                    {order.items.length} item(s) from your store
                  </div>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 p-5">
                  <div className="lg:col-span-2 space-y-5">
                    {order.items.map((item) => {
                      const next = nextStatus[item.fulfillmentStatus];

                      return (
                        <div
                          key={item._id}
                          className="flex flex-col sm:flex-row gap-4 border-b border-gray-100 pb-5 last:border-0 last:pb-0"
                        >
                          <img
                            src={
                              item.image ||
                              "https://placehold.co/120x120?text=Product"
                            }
                            alt={item.name}
                            className="w-24 h-24 rounded-lg object-cover bg-gray-100"
                          />

                          <div className="flex-1">
                            <h4 className="font-semibold text-gray-900">
                              {item.name}
                            </h4>

                            <p className="text-sm text-gray-500 mt-1">
                              ₹{item.price.toLocaleString("en-IN")} ×{" "}
                              {item.quantity}
                            </p>

                            <p className="font-semibold text-gray-800 mt-1">
                              ₹
                              {(
                                item.price * item.quantity
                              ).toLocaleString("en-IN")}
                            </p>

                            <div className="flex flex-wrap items-center gap-3 mt-3">
                              <span
                                className={`text-xs font-semibold px-3 py-1.5 rounded-full capitalize ${
                                  statusStyles[item.fulfillmentStatus]
                                }`}
                              >
                                {item.fulfillmentStatus}
                              </span>

                              {next && (
                                <button
                                  disabled={updatingItem === item._id}
                                  onClick={() =>
                                    updateStatus(
                                      order._id,
                                      item._id,
                                      next
                                    )
                                  }
                                  className="flex items-center gap-2 bg-orange-500 hover:bg-orange-600 disabled:opacity-50 text-white text-sm font-medium px-4 py-2 rounded-lg transition"
                                >
                                  {updatingItem === item._id
                                    ? "Updating..."
                                    : next === "processing"
                                    ? "Start Processing"
                                    : next === "shipped"
                                    ? "Mark as Shipped"
                                    : "Mark as Delivered"}

                                  {next === "shipped" ? (
                                    <Truck size={15} />
                                  ) : (
                                    <CheckCircle size={15} />
                                  )}
                                </button>
                              )}
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>

                  <div className="bg-gray-50 rounded-xl p-4 h-fit">
                    <h4 className="font-semibold text-gray-900 mb-4">
                      Customer Details
                    </h4>

                    <div className="space-y-3 text-sm text-gray-600">
                      <p className="flex items-center gap-2">
                        <User size={16} className="text-orange-500" />
                        {order.customer.name}
                      </p>

                      <p className="flex items-center gap-2 break-all">
                        <Mail size={16} className="text-orange-500 shrink-0" />
                        {order.customer.email}
                      </p>

                      <p className="flex items-center gap-2">
                        <Phone size={16} className="text-orange-500" />
                        {order.customer.phone}
                      </p>

                      <div className="border-t border-gray-200 pt-3">
                        <p className="flex items-center gap-2 font-semibold text-gray-800 mb-2">
                          <MapPin size={16} className="text-orange-500" />
                          Delivery Address
                        </p>

                        <p>
                          {order.shippingAddress.address},{" "}
                          {order.shippingAddress.city},{" "}
                          {order.shippingAddress.state} -{" "}
                          {order.shippingAddress.pincode}
                        </p>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="px-5 py-3 bg-gray-50 border-t border-gray-100 text-sm text-gray-600 flex justify-between">
                  <span>Your product subtotal</span>
                  <strong className="text-gray-900">
                    ₹
                    {order.items
                      .reduce(
                        (total, item) =>
                          total + item.price * item.quantity,
                        0
                      )
                      .toLocaleString("en-IN")}
                  </strong>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default SellerOrdersPage;
