
import { Heart, ShoppingBag, Star } from "lucide-react";
import type { Product } from "../types/product";
import { Link } from "react-router-dom";
import { useCart } from "../context/CartContext";
import { useWishlist } from "../context/WishlistContext";

interface ProductCardProps {
    product: Product;
}

const ProductCard = ({ product }: ProductCardProps) => {
    const { addToCart } = useCart();
    const { toggleWishlist, isWishlisted } = useWishlist();

    const discount =
        product.originalPrice > product.price && product.originalPrice > 0
            ? Math.round(
                ((product.originalPrice - product.price) /
                    product.originalPrice) * 100
            )
            : 0;

    return (
        <div className="group bg-white rounded-2xl border border-gray-100 overflow-hidden hover:shadow-xl transition-all duration-300">

            <div className="relative bg-gray-50 overflow-hidden">

                <Link to={`/products/${product._id}`}>
                    <img
                        src={product.images[0]}
                        alt={product.name}
                        className="w-full h-56 object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                </Link>

                {discount > 0 && (
                    <span className="absolute top-3 left-3 bg-orange-500 text-white text-xs font-bold px-3 py-1.5 rounded-full shadow-sm">
                        {discount}% OFF
                    </span>
                )}

                <button
                    onClick={() => toggleWishlist(product)}
                    aria-label="Toggle wishlist"
                    className="absolute top-3 right-3 bg-white p-2 rounded-full shadow transition hover:scale-110"
                >
                    <Heart
                        size={18}
                        className={
                            isWishlisted(product._id)
                                ? "fill-red-500 text-red-500"
                                : "text-gray-600"
                        }
                    />
                </button>
            </div>

            <div className="p-4">

                <p className="text-xs text-gray-400 uppercase tracking-wider">
                    {product.brand}
                </p>

                <Link
                    to={`/products/${product._id}`}
                    className="font-semibold text-gray-900 mt-1 truncate block hover:text-orange-500 transition"
                >
                    {product.name}
                </Link>

                <div className="flex items-center gap-1 mt-2 text-sm">
                    <Star size={15} className="fill-yellow-400 text-yellow-400" />
                    <span className="font-medium">{product.rating}</span>
                    <span className="text-gray-400">Rating</span>
                </div>

                <div className="flex items-center gap-2 mt-3">
                    <span className="font-bold text-lg">
                        ₹{product.price.toLocaleString("en-IN")}
                    </span>

                    <span className="text-gray-400 line-through text-sm">
                        ₹{product.originalPrice.toLocaleString("en-IN")}
                    </span>
                    <div className="mt-3">
                        <span
                            className={`text-xs font-semibold px-3 py-1 rounded-full ${product.stock > 0
                                ? "bg-green-50 text-green-700"
                                : "bg-red-50 text-red-600"
                                }`}
                        >
                            {product.stock > 0 ? "In Stock" : "Out of Stock"}
                        </span>
                    </div>
                </div>

                <button
                    onClick={() => addToCart(product)}
                    disabled={product.stock <= 0}
                    className="mt-4 w-full bg-gray-900 text-white py-3 rounded-xl flex items-center justify-center gap-2 font-semibold hover:bg-orange-500 active:scale-95 transition-all duration-300 disabled:bg-gray-300 disabled:cursor-not-allowed"
                >
                    <ShoppingBag size={17} />
                    {product.stock > 0 ? "Add to Cart" : "Out of Stock"}
                </button>

            </div>
        </div>
    );
};

export default ProductCard;