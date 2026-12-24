
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import axios from "axios";
import { ShieldCheck, Truck, CreditCard } from "lucide-react";

import { useCart } from "../context/CartContext";
import { useAuth } from "../context/AuthContext";

const API_URL = import.meta.env.VITE_API_URL;
const COD_FEE = 50;

function CheckoutPage() {
    const { cartItems, subtotal, clearCart } = useCart();
    const navigate = useNavigate();
    const { token } = useAuth();

    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");
    const [paymentMethod, setPaymentMethod] = useState<"cod" | "online_demo">("cod");

    const [form, setForm] = useState({
        name: "",
        email: "",
        phone: "",
        address: "",
        city: "",
        state: "",
        pincode: "",
    });

    const deliveryCharge = subtotal >= 999 ? 0 : 49;
    const codFee = paymentMethod === "cod" ? COD_FEE : 0;
    const total = subtotal + deliveryCharge + codFee;

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        setForm({ ...form, [e.target.name]: e.target.value });
    };

    const handleCheckout = async (e: React.FormEvent) => {
        e.preventDefault();

        if (cartItems.length === 0) return;

        try {
            setLoading(true);
            setError("");

            if (!token) {
                navigate("/login");
                return;
            }

            console.log("Selected payment method:", paymentMethod);

            const response = await axios.post(
                `${API_URL}/orders`,
                {
                    customer: {
                        name: form.name,
                        email: form.email,
                        phone: form.phone,
                    },
                    shippingAddress: {
                        address: form.address,
                        city: form.city,
                        state: form.state,
                        pincode: form.pincode,
                    },
                    items: cartItems.map((item) => ({
                        productId: item.product._id,
                        quantity: item.quantity,
                    })),
                    paymentMethod,
                },
                {
                    headers: {
                        Authorization: `Bearer ${token}`,
                    },
                }
            );

            clearCart();

            navigate("/order-success", {
                state: { order: response.data.order },
            });
        } catch (err) {
            if (axios.isAxiosError(err)) {
                setError(
                    err.response?.data?.message || "Unable to place your order."
                );
            } else {
                setError("Something went wrong. Please try again.");
            }
        } finally {
            setLoading(false);
        }
    };

    if (cartItems.length === 0) {
        return (
            <div className="min-h-[70vh] flex flex-col items-center justify-center px-5">
                <h2 className="text-2xl font-bold">Your cart is empty</h2>
                <Link to="/products" className="mt-5 text-orange-500 font-semibold">
                    Continue shopping
                </Link>
            </div>
        );
    }

    const fields = [
        { name: "name", label: "Full Name", placeholder: "Your full name" },
        { name: "email", label: "Email Address", placeholder: "you@example.com" },
        { name: "phone", label: "Phone Number", placeholder: "10-digit phone number" },
        { name: "address", label: "Street Address", placeholder: "House number, street, area" },
        { name: "city", label: "City", placeholder: "Your city" },
        { name: "state", label: "State", placeholder: "Your state" },
        { name: "pincode", label: "PIN Code", placeholder: "6-digit PIN code" },
    ];

    return (
        <main className="min-h-screen bg-gray-50 px-4 py-12 sm:px-6">
            <div className="mx-auto max-w-7xl">
                <p className="text-sm font-bold uppercase tracking-widest text-orange-500">
                    Almost yours
                </p>

                <h1 className="mt-2 text-3xl font-extrabold text-gray-900">
                    Checkout
                </h1>

                <form onSubmit={handleCheckout} className="mt-9 grid gap-8 lg:grid-cols-3">
                    <section className="rounded-3xl bg-white p-6 shadow-sm sm:p-8 lg:col-span-2">
                        <h2 className="text-xl font-bold">Delivery Information</h2>

                        <p className="mt-1 text-sm text-gray-500">
                            Enter the address where you want your order delivered.
                        </p>

                        <div className="mt-7 grid gap-5 sm:grid-cols-2">
                            {fields.map((field) => (
                                <label
                                    key={field.name}
                                    className={`block ${field.name === "address" ? "sm:col-span-2" : ""}`}
                                >
                                    <span className="mb-2 block text-sm font-semibold text-gray-700">
                                        {field.label}
                                    </span>

                                    <input
                                        required
                                        type={
                                            field.name === "email"
                                                ? "email"
                                                : field.name === "phone" || field.name === "pincode"
                                                    ? "tel"
                                                    : "text"
                                        }
                                        name={field.name}
                                        value={form[field.name as keyof typeof form]}
                                        onChange={handleChange}
                                        placeholder={field.placeholder}
                                        pattern={
                                            field.name === "phone"
                                                ? "[0-9]{10}"
                                                : field.name === "pincode"
                                                    ? "[0-9]{6}"
                                                    : undefined
                                        }
                                        className="w-full rounded-xl border border-gray-200 bg-gray-50 px-4 py-3 outline-none transition focus:border-orange-500 focus:bg-white focus:ring-2 focus:ring-orange-100"
                                    />
                                </label>
                            ))}
                        </div>

                        <div className="mt-9">
                            <h2 className="text-xl font-bold">Payment Method</h2>

                            <p className="mt-1 text-sm text-gray-500">
                                Choose how you want to pay for your order.
                            </p>

                            <div className="mt-5 grid gap-4 sm:grid-cols-2">
                                <button
                                    type="button"
                                    onClick={() => setPaymentMethod("cod")}
                                    className={`rounded-2xl border-2 p-5 text-left transition ${
                                        paymentMethod === "cod"
                                            ? "border-orange-500 bg-orange-50"
                                            : "border-gray-200 hover:border-orange-300"
                                    }`}
                                >
                                    <Truck className="mb-3 text-orange-500" size={26} />

                                    <p className="font-bold text-gray-900">
                                        Cash on Delivery
                                    </p>

                                    <p className="mt-1 text-sm text-gray-500">
                                        Pay when your order arrives.
                                    </p>

                                    <p className="mt-3 text-sm font-semibold text-orange-600">
                                        + ₹50 COD charge
                                    </p>

                                    {paymentMethod === "cod" && (
                                        <p className="mt-3 text-sm font-bold text-orange-600">
                                            Selected ✓
                                        </p>
                                    )}
                                </button>

                                <button
                                    type="button"
                                    onClick={() => setPaymentMethod("online_demo")}
                                    className={`rounded-2xl border-2 p-5 text-left transition ${
                                        paymentMethod === "online_demo"
                                            ? "border-orange-500 bg-orange-50"
                                            : "border-gray-200 hover:border-orange-300"
                                    }`}
                                >
                                    <CreditCard className="mb-3 text-orange-500" size={26} />

                                    <p className="font-bold text-gray-900">
                                        Online Demo Payment
                                    </p>

                                    <p className="mt-1 text-sm text-gray-500">
                                        Simulated payment for project demonstration.
                                    </p>

                                    <p className="mt-3 text-sm font-semibold text-green-600">
                                        No extra charge
                                    </p>

                                    {paymentMethod === "online_demo" && (
                                        <p className="mt-3 text-sm font-bold text-orange-600">
                                            Selected ✓
                                        </p>
                                    )}
                                </button>
                            </div>

                            {paymentMethod === "online_demo" && (
                                <div className="mt-4 rounded-xl border border-blue-100 bg-blue-50 p-4 text-sm text-blue-800">
                                    <strong>Demo mode only:</strong> No real payment
                                    will be processed. Do not enter real card details.
                                    This option simulates a successful payment.
                                </div>
                            )}
                        </div>

                        {error && (
                            <p role="alert" className="mt-5 rounded-xl bg-red-50 p-4 text-sm text-red-600">
                                {error}
                            </p>
                        )}

                        <button
                            type="submit"
                            disabled={loading}
                            className="mt-7 w-full rounded-xl bg-orange-500 py-4 font-bold text-white transition hover:bg-orange-600 disabled:cursor-not-allowed disabled:opacity-60"
                        >
                            {loading
                                ? "Processing..."
                                : paymentMethod === "cod"
                                    ? "Place COD Order"
                                    : "Simulate Online Payment"}
                        </button>
                    </section>

                    <aside className="h-fit rounded-3xl bg-white p-6 shadow-sm lg:sticky lg:top-24">
                        <h2 className="text-xl font-bold">Order Summary</h2>

                        <div className="mt-6 space-y-4">
                            {cartItems.map((item) => (
                                <div key={item.product._id} className="flex justify-between gap-3 text-sm">
                                    <span className="text-gray-500">
                                        {item.product.name} × {item.quantity}
                                    </span>

                                    <span className="font-semibold">
                                        ₹{(item.product.price * item.quantity).toLocaleString("en-IN")}
                                    </span>
                                </div>
                            ))}

                            <div className="border-t border-gray-100 pt-4 text-sm">
                                <div className="flex justify-between text-gray-500">
                                    <span>Subtotal</span>
                                    <span>₹{subtotal.toLocaleString("en-IN")}</span>
                                </div>

                                <div className="mt-3 flex justify-between text-gray-500">
                                    <span>Delivery</span>
                                    <span>{deliveryCharge === 0 ? "FREE" : `₹${deliveryCharge}`}</span>
                                </div>

                                <div className="mt-3 flex justify-between text-gray-500">
                                    <span>COD Charge</span>
                                    <span>{codFee === 0 ? "₹0" : `₹${codFee}`}</span>
                                </div>
                            </div>

                            <div className="flex justify-between border-t border-gray-100 pt-4">
                                <span className="font-bold">Total</span>

                                <span className="text-xl font-extrabold text-orange-500">
                                    ₹{total.toLocaleString("en-IN")}
                                </span>
                            </div>
                        </div>

                        <div className="mt-6 flex items-center gap-2 text-xs text-gray-400">
                            <ShieldCheck size={17} />
                            Secure order processing
                        </div>
                    </aside>
                </form>
            </div>
        </main>
    );
}

export default CheckoutPage;
