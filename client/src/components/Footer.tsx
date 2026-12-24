import {
  FaInstagram,
  FaFacebookF,
  FaTwitter,
} from "react-icons/fa";

import { ShoppingBag } from "lucide-react";

const Footer = () => {
  return (
    <footer className="bg-gray-950 text-white">

      <div className="max-w-7xl mx-auto px-5 py-14">

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-10">

          <div>
            <h2 className="text-2xl font-extrabold">
              Shop<span className="text-orange-500">Sphere</span>
            </h2>

            <p className="text-gray-400 text-sm leading-relaxed mt-4">
              Your destination for quality products,
              modern collections and an amazing shopping experience.
            </p>

            <div className="flex gap-4 mt-6 text-gray-400">
              <FaInstagram className="hover:text-orange-500 cursor-pointer" />
              <FaFacebookF className="hover:text-orange-500 cursor-pointer" />
              <FaTwitter className="hover:text-orange-500 cursor-pointer" />
            </div>
          </div>

          <div>
            <h3 className="font-bold mb-5">Quick Links</h3>
            <div className="flex flex-col gap-3 text-gray-400 text-sm">
              <a href="/" className="hover:text-orange-500">Home</a>
              <a href="/products" className="hover:text-orange-500">Shop</a>
              <a href="/about" className="hover:text-orange-500">About Us</a>
              <a href="/contact" className="hover:text-orange-500">Contact</a>
            </div>
          </div>

          <div>
            <h3 className="font-bold mb-5">Customer Service</h3>
            <div className="flex flex-col gap-3 text-gray-400 text-sm">
              <a href="/account" className="hover:text-orange-500">My Account</a>
              <a href="/orders" className="hover:text-orange-500">My Orders</a>
              <a href="/shipping" className="hover:text-orange-500">Shipping</a>
              <a href="/returns" className="hover:text-orange-500">Returns</a>
            </div>
          </div>

          <div>
            <h3 className="font-bold mb-5">Our Store</h3>
            <p className="text-gray-400 text-sm leading-relaxed">
              Shop smarter with ShopSphere.
              Discover your favourite products in one place.
            </p>

            <div className="flex items-center gap-2 mt-5 text-orange-500">
              <ShoppingBag size={20} />
              <span className="font-bold">ShopSphere</span>
            </div>
          </div>

        </div>

        <div className="border-t border-gray-800 mt-12 pt-7 text-center text-gray-500 text-sm">
          © 2026 ShopSphere. All rights reserved.
        </div>

      </div>

    </footer>
  );
};

export default Footer;
