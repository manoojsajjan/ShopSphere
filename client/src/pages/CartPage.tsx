
import { Link } from "react-router-dom";
import { ShoppingBag, Trash2, ArrowLeft, ShieldCheck } from "lucide-react";
import { useCart } from "../context/CartContext";

function CartPage() {
  const {
    cartItems,
    removeFromCart,
    updateQuantity,
    subtotal,
  } = useCart();

  const deliveryCharge = subtotal >= 999 || subtotal === 0 ? 0 : 49;
  const total = subtotal + deliveryCharge;

  if (cartItems.length === 0) {
    return (
      <main className="min-h-[70vh] bg-gray-50 px-4 py-20">
        <div className="mx-auto max-w-xl rounded-3xl bg-white p-10 text-center shadow-sm">
          <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-orange-50">
            <ShoppingBag size={36} className="text-orange-500" />
          </div>

          <h1 className="mt-6 text-2xl font-extrabold text-gray-900">
            Your cart is empty
          </h1>

          <p className="mt-3 text-gray-500">
            Looks like you haven't added anything to your cart yet.
          </p>

          <Link
            to="/products"
            className="mt-8 inline-flex items-center gap-2 rounded-xl bg-orange-500 px-6 py-3 font-semibold text-white transition hover:bg-orange-600"
          >
            <ShoppingBag size={18} />
            Explore Products
          </Link>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-gray-50 px-4 py-10 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-7xl">

        <div className="mb-8">
          <p className="text-sm font-semibold uppercase tracking-widest text-orange-500">
            Your shopping bag
          </p>

          <h1 className="mt-2 text-3xl font-extrabold text-gray-900">
            Shopping Cart
          </h1>

          <p className="mt-2 text-gray-500">
            {cartItems.length} different products in your cart.
          </p>
        </div>

        <div className="grid items-start gap-8 lg:grid-cols-3">

          {/* Cart Items */}
          <div className="space-y-4 lg:col-span-2">
            {cartItems.map((item) => (
              <div
                key={item.product._id}
                className="flex flex-col gap-5 rounded-2xl border border-gray-100 bg-white p-5 shadow-sm sm:flex-row"
              >
                <Link
                  to={`/products/${item.product._id}`}
                  className="h-32 w-full shrink-0 overflow-hidden rounded-xl bg-gray-50 sm:w-32"
                >
                  <img
                    src={item.product.images?.[0]}
                    alt={item.product.name}
                    className="h-full w-full object-cover"
                  />
                </Link>

                <div className="flex flex-1 flex-col justify-between gap-4">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="text-xs font-semibold uppercase tracking-wider text-gray-400">
                        {item.product.brand}
                      </p>

                      <Link
                        to={`/products/${item.product._id}`}
                        className="mt-1 block font-bold text-gray-900 hover:text-orange-500"
                      >
                        {item.product.name}
                      </Link>

                      <p className="mt-1 text-sm text-gray-500">
                        ₹{item.product.price.toLocaleString("en-IN")} each
                      </p>
                    </div>

                    <button
                      onClick={() => removeFromCart(item.product._id)}
                      aria-label={`Remove ${item.product.name}`}
                      className="rounded-lg p-2 text-gray-400 transition hover:bg-red-50 hover:text-red-500"
                    >
                      <Trash2 size={19} />
                    </button>
                  </div>

                  <div className="flex items-center justify-between">
                    <div className="flex items-center rounded-lg border border-gray-200">
                      <button
                        disabled={item.quantity <= 1}
                        onClick={() =>
                          updateQuantity(
                            item.product._id,
                            item.quantity - 1
                          )
                        }
                        className="px-3 py-2 disabled:opacity-30"
                      >
                        −
                      </button>

                      <span className="min-w-8 text-center text-sm font-semibold">
                        {item.quantity}
                      </span>

                      <button
                        disabled={item.quantity >= item.product.stock}
                        onClick={() =>
                          updateQuantity(
                            item.product._id,
                            item.quantity + 1
                          )
                        }
                        className="px-3 py-2 disabled:opacity-30"
                      >
                        +
                      </button>
                    </div>

                    <p className="font-extrabold text-gray-900">
                      ₹{(item.product.price * item.quantity).toLocaleString("en-IN")}
                    </p>
                  </div>
                </div>
              </div>
            ))}

            <Link
              to="/products"
              className="inline-flex items-center gap-2 pt-3 text-sm font-semibold text-gray-600 transition hover:text-orange-500"
            >
              <ArrowLeft size={17} />
              Continue Shopping
            </Link>
          </div>

          {/* Order Summary */}
          <aside className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm lg:sticky lg:top-24">
            <h2 className="text-xl font-extrabold text-gray-900">
              Order Summary
            </h2>

            <div className="mt-6 space-y-4 text-sm">
              <div className="flex justify-between text-gray-500">
                <span>Subtotal</span>
                <span className="font-semibold text-gray-900">
                  ₹{subtotal.toLocaleString("en-IN")}
                </span>
              </div>

              <div className="flex justify-between text-gray-500">
                <span>Delivery</span>
                <span className="font-semibold text-gray-900">
                  {deliveryCharge === 0
                    ? "FREE"
                    : `₹${deliveryCharge}`}
                </span>
              </div>

              {deliveryCharge > 0 && (
                <p className="rounded-lg bg-orange-50 p-3 text-xs text-orange-700">
                  Add ₹{(999 - subtotal).toLocaleString("en-IN")} more for free delivery.
                </p>
              )}

              <div className="border-t border-gray-100 pt-4">
                <div className="flex justify-between">
                  <span className="font-bold text-gray-900">
                    Total Amount
                  </span>
                  <span className="text-xl font-extrabold text-orange-500">
                    ₹{total.toLocaleString("en-IN")}
                  </span>
                </div>
              </div>
            </div>
            
            <Link to="/checkout">
            <button 
            //   disabled={cartItems.length === 0}
              className="mt-7 w-full rounded-xl bg-orange-500 py-4 font-bold text-white transition hover:bg-orange-600 disabled:bg-gray-300"
            >
              Proceed to Checkout
            </button>
            </Link>

            <div className="mt-5 flex items-center justify-center gap-2 text-xs text-gray-400">
              <ShieldCheck size={16} />
              Secure shopping experience
            </div>
          </aside>
        </div>
      </div>
    </main>
  );
}

export default CartPage;
