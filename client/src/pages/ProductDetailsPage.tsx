
import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { Heart, ShoppingBag, Star, Truck, ShieldCheck } from "lucide-react";
import { useCart } from "../context/CartContext";

import { getProductById } from "../services/productService";
import type { Product } from "../types/product";
import ReviewSection from "../components/ReviewSection";
import { useAuth } from "../context/AuthContext";
import axios from "axios";

function ProductDetailsPage() {
    const { id } = useParams<{ id: string }>();
    const { addToCart } = useCart();

    const [product, setProduct] = useState<Product | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [selectedImage, setSelectedImage] = useState(0);
    const [quantity, setQuantity] = useState(1);
    const { token } = useAuth();

    const [deliveredOrders, setDeliveredOrders] = useState<
        {
            _id: string;
            orderStatus?: string;
            items: {
                product: string | { _id: string };
                fulfillmentStatus?: string;
            }[];
        }[]
    >([]);

    useEffect(() => {
        const fetchMyOrders = async () => {
            if (!token) {
                setDeliveredOrders([]);
                return;
            }

            try {
                const response = await axios.get(
                    `${import.meta.env.VITE_API_URL}/orders/my-orders`,
                    {
                        headers: {
                            Authorization: `Bearer ${token}`,
                        },
                    }
                );

                setDeliveredOrders(response.data.orders || []);
            } catch (error) {
                console.error("Unable to fetch customer orders:", error);
                setDeliveredOrders([]);
            }
        };

        fetchMyOrders();
    }, [token]);

    useEffect(() => {
        if (!id) return;

        const fetchProduct = async () => {
            try {
                setLoading(true);
                const data = await getProductById(id);
                setProduct(data);
            } catch (err) {
                console.error(err);
                setError("Unable to load product details.");
            } finally {
                setLoading(false);
            }
        };

        fetchProduct();
    }, [id]);

    if (loading) {
        return (
            <div className="min-h-screen flex items-center justify-center">
                <p className="text-gray-500 animate-pulse">
                    Loading product details...
                </p>
            </div>
        );
    }

    if (error || !product) {
        return (
            <div className="min-h-screen flex items-center justify-center">
                <p className="text-red-500">
                    {error || "Product not found."}
                </p>
            </div>
        );
    }

    const discount =
        product.originalPrice > product.price && product.originalPrice > 0
            ? Math.round(
                ((product.originalPrice - product.price) /
                    product.originalPrice) * 100
            )
            : 0;

    const images = product.images?.length ? product.images : [];

    return (
        <main className="min-h-screen bg-gray-50 px-4 py-10 sm:px-6 lg:px-8">
            <div className="mx-auto max-w-7xl">

                <p className="mb-8 text-sm text-gray-500">
                    Home / Products /{" "}
                    <span className="font-semibold text-gray-900">
                        {product.name}
                    </span>
                </p>

                <div className="grid gap-10 rounded-3xl bg-white p-5 shadow-sm md:grid-cols-2 md:p-10">

                    {/* Product Images */}
                    <div>
                        <div className="relative flex aspect-square items-center justify-center overflow-hidden rounded-2xl bg-gray-50">
                            {images.length > 0 ? (
                                <img
                                    src={images[selectedImage]}
                                    alt={product.name}
                                    className="h-full w-full object-contain p-6"
                                />
                            ) : (
                                <p className="text-gray-400">No image available</p>
                            )}

                            {discount > 0 && (
                                <span className="absolute left-4 top-4 rounded-full bg-orange-500 px-4 py-2 text-sm font-bold text-white">
                                    {discount}% OFF
                                </span>
                            )}
                        </div>

                        {images.length > 1 && (
                            <div className="mt-4 flex gap-3 overflow-x-auto">
                                {images.map((image, index) => (
                                    <button
                                        key={`${image}-${index}`}
                                        onClick={() => setSelectedImage(index)}
                                        className={`h-20 w-20 shrink-0 overflow-hidden rounded-xl border-2 ${selectedImage === index
                                            ? "border-orange-500"
                                            : "border-gray-100"
                                            }`}
                                    >
                                        <img
                                            src={image}
                                            alt={`${product.name} ${index + 1}`}
                                            className="h-full w-full object-cover"
                                        />
                                    </button>
                                ))}
                            </div>
                        )}
                    </div>

                    {/* Product Information */}
                    <div className="flex flex-col justify-center">
                        <p className="text-sm font-semibold uppercase tracking-widest text-orange-500">
                            {product.brand}
                        </p>

                        <h1 className="mt-3 text-3xl font-extrabold leading-tight text-gray-900 sm:text-4xl">
                            {product.name}
                        </h1>

                        <div className="mt-5 flex items-center gap-2">
                            <Star className="fill-yellow-400 text-yellow-400" size={20} />
                            <span className="font-semibold text-gray-900">
                                {product.rating}
                            </span>
                            <span className="text-sm text-gray-400">
                                Customer rating
                            </span>
                        </div>

                        <p className="mt-6 leading-7 text-gray-500">
                            {product.description}
                        </p>

                        <div className="mt-7 flex flex-wrap items-center gap-3">
                            <span className="text-3xl font-extrabold text-gray-900">
                                ₹{product.price.toLocaleString("en-IN")}
                            </span>

                            {discount > 0 && (
                                <>
                                    <span className="text-lg text-gray-400 line-through">
                                        ₹{product.originalPrice.toLocaleString("en-IN")}
                                    </span>
                                    <span className="rounded-lg bg-green-50 px-3 py-1 text-sm font-bold text-green-700">
                                        Save {discount}%
                                    </span>
                                </>
                            )}
                        </div>

                        <div className="mt-6">
                            <span
                                className={`rounded-full px-4 py-2 text-sm font-semibold ${product.stock > 0
                                    ? "bg-green-50 text-green-700"
                                    : "bg-red-50 text-red-600"
                                    }`}
                            >
                                {product.stock > 0
                                    ? `${product.stock} items available`
                                    : "Out of Stock"}
                            </span>
                        </div>

                        <div className="mt-8 flex flex-wrap items-center gap-4">
                            <div className="flex items-center rounded-xl border border-gray-200">
                                <button
                                    disabled={quantity <= 1}
                                    onClick={() => setQuantity((q) => q - 1)}
                                    className="px-4 py-3 text-lg disabled:opacity-30"
                                >
                                    −
                                </button>

                                <span className="min-w-8 text-center font-semibold">
                                    {quantity}
                                </span>

                                <button
                                    disabled={quantity >= product.stock}
                                    onClick={() => setQuantity((q) => q + 1)}
                                    className="px-4 py-3 text-lg disabled:opacity-30"
                                >
                                    +
                                </button>
                            </div>

                            <button
                                onClick={() => addToCart(product, quantity)}
                                disabled={product.stock <= 0}
                                className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-orange-500 px-6 py-4 font-bold text-white transition hover:bg-orange-600 disabled:cursor-not-allowed disabled:bg-gray-300"
                            >
                                <ShoppingBag size={19} />
                                Add to Cart
                            </button>

                            <button
                                aria-label="Add to wishlist"
                                className="rounded-xl border border-gray-200 p-4 text-gray-700 transition hover:border-orange-500 hover:text-orange-500"
                            >
                                <Heart size={21} />
                            </button>
                        </div>

                        <div className="mt-9 grid grid-cols-2 gap-4 border-t border-gray-100 pt-6">
                            <div className="flex gap-3">
                                <Truck className="text-orange-500" />
                                <div>
                                    <p className="text-sm font-semibold">Fast Delivery</p>
                                    <p className="text-xs text-gray-400">Quick shipping</p>
                                </div>
                            </div>

                            <div className="flex gap-3">
                                <ShieldCheck className="text-orange-500" />
                                <div>
                                    <p className="text-sm font-semibold">Secure Shopping</p>
                                    <p className="text-xs text-gray-400">Safe checkout</p>
                                </div>
                            </div>
                        </div>
                    </div>

                </div>
            <ReviewSection
                productId={product._id}
                deliveredOrders={deliveredOrders}
            />
            </div>
        </main>
    );
}

export default ProductDetailsPage;
