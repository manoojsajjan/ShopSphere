
import { Link } from "react-router-dom";
import { Heart, ShoppingBag, Trash2 } from "lucide-react";

import { useWishlist } from "../context/WishlistContext";
import { useCart } from "../context/CartContext";

function WishlistPage() {
  const { wishlist, removeFromWishlist } = useWishlist();
  const { addToCart } = useCart();

  return (
    <main className="min-h-screen bg-gray-50 px-4 py-12 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-7xl">
        <div className="mb-10">
          <p className="text-sm font-bold uppercase tracking-widest text-orange-500">
            Your favourites
          </p>
          <h1 className="mt-2 text-3xl font-extrabold text-gray-900">
            My Wishlist
          </h1>
          <p className="mt-2 text-gray-500">
            {wishlist.length} saved products
          </p>
        </div>

        {wishlist.length === 0 ? (
          <div className="rounded-3xl bg-white px-6 py-20 text-center shadow-sm">
            <Heart size={48} className="mx-auto text-orange-400" />
            <h2 className="mt-5 text-2xl font-bold text-gray-900">
              Your wishlist is empty
            </h2>
            <p className="mt-2 text-gray-500">
              Save your favourite products and find them here.
            </p>
            <Link
              to="/products"
              className="mt-7 inline-flex items-center gap-2 rounded-xl bg-orange-500 px-6 py-3 font-semibold text-white hover:bg-orange-600"
            >
              <ShoppingBag size={18} />
              Explore Products
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {wishlist.map((product) => (
              <article
                key={product._id}
                className="group overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm transition hover:-translate-y-1 hover:shadow-xl"
              >
                <div className="relative aspect-square overflow-hidden bg-gray-50">
                  <Link to={`/products/${product._id}`}>
                    <img
                      src={product.images?.[0]}
                      alt={product.name}
                      className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                    />
                  </Link>

                  <button
                    onClick={() => removeFromWishlist(product._id)}
                    aria-label={`Remove ${product.name} from wishlist`}
                    className="absolute right-3 top-3 rounded-full bg-white p-2 text-red-500 shadow-md hover:bg-red-50"
                  >
                    <Trash2 size={18} />
                  </button>
                </div>

                <div className="p-5">
                  <p className="text-xs uppercase tracking-wider text-gray-400">
                    {product.brand}
                  </p>

                  <Link
                    to={`/products/${product._id}`}
                    className="mt-2 block truncate font-bold text-gray-900 hover:text-orange-500"
                  >
                    {product.name}
                  </Link>

                  <p className="mt-3 text-xl font-extrabold text-gray-900">
                    ₹{product.price.toLocaleString("en-IN")}
                  </p>

                  <button
                    disabled={product.stock <= 0}
                    onClick={() => addToCart(product)}
                    className="mt-5 flex w-full items-center justify-center gap-2 rounded-xl bg-gray-900 py-3 font-semibold text-white transition hover:bg-orange-500 disabled:bg-gray-300"
                  >
                    <ShoppingBag size={17} />
                    {product.stock > 0 ? "Add to Cart" : "Out of Stock"}
                  </button>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>
    </main>
  );
}

export default WishlistPage;
