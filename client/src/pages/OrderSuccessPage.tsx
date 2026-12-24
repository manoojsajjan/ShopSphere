
import { Link, useLocation, Navigate } from "react-router-dom";
import { CheckCircle2, Package, ShoppingBag } from "lucide-react";

function OrderSuccessPage() {
  const location = useLocation();
  const order = location.state?.order;

  if (!order) {
    return <Navigate to="/products" replace />;
  }

  return (
    <main className="min-h-screen bg-gray-50 px-4 py-16">
      <div className="mx-auto max-w-2xl rounded-3xl bg-white p-8 text-center shadow-sm sm:p-12">
        <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-green-50">
          <CheckCircle2 size={46} className="text-green-600" />
        </div>

        <p className="mt-6 text-sm font-bold uppercase tracking-widest text-green-600">
          Order successfully placed
        </p>

        <h1 className="mt-3 text-3xl font-extrabold text-gray-900">
          Thank you for shopping!
        </h1>

        <p className="mt-3 text-gray-500">
          Your ShopSphere order has been received.
        </p>

        <div className="mt-9 rounded-2xl bg-gray-50 p-6 text-left">
          <div className="flex items-center justify-between">
            <span className="text-sm text-gray-500">Order Number</span>
            <span className="font-bold text-gray-900">{order.orderNumber}</span>
          </div>

          <div className="mt-4 flex items-center justify-between">
            <span className="text-sm text-gray-500">Payment Method</span>
            <span className="font-semibold text-gray-900">
              {order.paymentMethod === "cod"
                ? "Cash on Delivery"
                : order.paymentMethod === "online_demo"
                  ? "Online Payment (Demo)"
                  : "Unknown"}
            </span>
          </div>

          <div className="mt-3 flex items-center justify-between">
            <span className="text-sm text-gray-500">Payment Status</span>
            <span className="font-semibold text-gray-900">
              {order.paymentStatus === "paid" ? "Paid" : "Pending"}
            </span>
          </div>

          <div className="mt-4 flex items-center justify-between border-t pt-4">
            <span className="font-bold">Total Amount</span>
            <span className="text-xl font-extrabold text-orange-500">
              ₹{order.totalAmount.toLocaleString("en-IN")}
            </span>
          </div>
        </div>

        <div className="mt-7 flex flex-col gap-3 sm:flex-row">
          <Link
            to="/products"
            className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-orange-500 px-5 py-3 font-bold text-white hover:bg-orange-600"
          >
            <ShoppingBag size={18} />
            Continue Shopping
          </Link>

          <Link
            to="/"
            className="flex flex-1 items-center justify-center gap-2 rounded-xl border border-gray-200 px-5 py-3 font-semibold text-gray-700 hover:bg-gray-50"
          >
            <Package size={18} />
            Back Home
          </Link>
        </div>
      </div>
    </main>
  );
}

export default OrderSuccessPage;
