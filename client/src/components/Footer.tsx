import {
  FaInstagram,
  FaGithub,
  FaLinkedin
} from "react-icons/fa";

import { ShoppingBag } from "lucide-react";

const Footer = () => {
  return (
    <footer className="bg-gray-950 text-gray-300">
      <div className="mx-auto max-w-7xl px-6 py-12">
        <div className="grid grid-cols-1 gap-10 sm:grid-cols-2 lg:grid-cols-3">

          {/* Brand */}
          <div>
            <div className="mb-4 flex items-center gap-2">
              <div className="rounded-lg bg-indigo-600 p-2">
                <ShoppingBag size={22} className="text-white" />
              </div>
              <h2 className="text-2xl font-bold text-white">
                Shop<span className="text-indigo-400">Sphere</span>
              </h2>
            </div>

            <p className="max-w-sm text-sm leading-7 text-gray-400">
              Discover amazing products, explore new collections,
              and enjoy a seamless online shopping experience.
            </p>
          </div>

          {/* Quick Links */}
          <div>
            <h3 className="mb-4 text-lg font-semibold text-white">
              Quick Links
            </h3>
            <ul className="space-y-3 text-sm">
              <li>
                <a href="/" className="transition hover:text-indigo-400">
                  Home
                </a>
              </li>
              <li>
                <a href="/products" className="transition hover:text-indigo-400">
                  Products
                </a>
              </li>
              <li>
                <a href="/cart" className="transition hover:text-indigo-400">
                  Shopping Cart
                </a>
              </li>
            </ul>
          </div>

          {/* Developer */}
          <div>
            <h3 className="mb-4 text-lg font-semibold text-white">
              Connect With Developer
            </h3>

            <p className="mb-4 text-sm text-gray-400">
              Designed & Developed by
            </p>

            <h2 className="mb-5 text-xl font-bold text-white">
              Manooj Sajjan
            </h2>

            <div className="flex items-center gap-4">
              <a
                href="https://github.com/manoojsajjan"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="GitHub"
                className="rounded-full bg-gray-800 p-3 transition hover:bg-indigo-600 hover:text-white"
              >
                <FaGithub size={20} />
              </a>

              <a
                href="https://www.instagram.com/manoj.sajjan_1123"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Instagram"
                className="rounded-full bg-gray-800 p-3 transition hover:bg-pink-600 hover:text-white"
              >
                <FaInstagram size={20} />
              </a>

              <a
                href="https://www.linkedin.com/in/manooj-sajjan-b56885330"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="LinkedIn"
                className="rounded-full bg-gray-800 p-3 transition hover:bg-blue-600 hover:text-white"
              >
                <FaLinkedin size={20} />
              </a>
            </div>
          </div>
        </div>

        <div className="mt-10 border-t border-gray-800 pt-6 text-center">
          <p className="text-sm text-gray-500">
            © {new Date().getFullYear()} ShopSphere. All rights reserved.
          </p>
          <p className="mt-2 text-xs text-gray-600">
            Built with React, TypeScript, Node.js & MongoDB ❤️
          </p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
