
import { useState } from "react";
import {
    ShoppingBag,
    Search,
    Heart,
    User,
    Menu,
    X,
    LogOut,
    
} from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import { useCart } from "../context/CartContext";
import { useAuth } from "../context/AuthContext";

const Navbar = () => {
    const [menuOpen, setMenuOpen] = useState(false);
    const [search, setSearch] = useState("");

    const { cartCount } = useCart();
    const { user, logout } = useAuth();
    const navigate = useNavigate();

    const handleSearch = (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();

        const query = search.trim();
        if (!query) return;

        navigate(`/products?search=${encodeURIComponent(query)}`);
        setMenuOpen(false);
    };

    const handleLogout = () => {
        logout();
        setMenuOpen(false);
        navigate("/login");
    };

    const navLinks = [
        { name: "Home", href: "/" },
        { name: "Shop", href: "/products" },
        { name: "Categories", href: "/categories" },
        { name: "About", href: "/about" },
        ...(user
            ? [
                // { name: "My Profile", href: "/profile" },
                { name: "My Orders", href: "/my-orders" },
            ]
            : [
                { name: "Sign In", href: "/login" },
                { name: "Register", href: "/register" },
            ]),
        ...(user?.role === "customer"
            ? [{ name: "Become a Seller", href: "/become-seller" }]
            : []),

        ...(user?.role === "admin"
            ? [{ name: "Admin Applications", href: "/admin/seller-applications" },
            {
                name: "Admin Dashboard",
                href: "/admin/dashboard",
            }, {
                name: "Product Approvals",
                href: "/admin/products",
            },
            { name: "User Management", href: "/admin/users" },
            ]
            : []),
        ...(user?.role === "seller"
            ? [
                { name: "Seller Dashboard", href: "/seller/dashboard" },
                { name: "My Products", href: "/seller/products" },
                { name: "Seller Orders", href: "/seller/orders" },
            ]
            : []),
    ];

    const closeMenu = () => setMenuOpen(false);

    return (
        <header className="sticky top-0 z-50 border-b border-gray-100 bg-white shadow-sm">
            <div className="mx-auto max-w-7xl px-5">

                <div className="flex h-20 items-center justify-between gap-6">

                    {/* Logo */}
                    <Link to="/" onClick={closeMenu} className="shrink-0">
                        <h1 className="text-2xl font-extrabold tracking-tight">
                            Shop<span className="text-orange-500">Sphere</span>
                        </h1>
                    </Link>

                    {/* Desktop Navigation */}
                    <nav className="hidden items-center gap-6 lg:flex">
                        {navLinks.map((link) => (
                            <Link
                                key={link.name}
                                to={link.href}
                                className="whitespace-nowrap text-sm font-medium text-gray-600 transition-colors hover:text-orange-500"
                            >
                                {link.name}
                            </Link>
                        ))}
                    </nav>

                    {/* Desktop Search */}
                    <form
                        onSubmit={handleSearch}
                        className="relative hidden max-w-sm flex-1 md:flex"
                    >
                        <Search
                            size={19}
                            className="absolute left-4 top-3.5 text-gray-400"
                        />
                        <input
                            type="search"
                            placeholder="Search products..."
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            className="w-full rounded-full bg-gray-100 py-3 pl-11 pr-4 text-sm outline-none transition-all focus:ring-2 focus:ring-orange-400"
                        />
                    </form>

                    {/* Action Icons */}
                    <div className="flex items-center gap-5">

                        <Link
                            to="/wishlist"
                            aria-label="Wishlist"
                            className="hidden text-gray-700 transition-colors hover:text-orange-500 sm:block"
                        >
                            <Heart size={21} />
                        </Link>

                        <Link
                            to={user ? "/profile" : "/login"}
                            aria-label="Account"
                            className="hidden text-gray-700 transition-colors hover:text-orange-500 sm:block"
                        >
                            <User size={21} />
                        </Link>

                        <Link
                            to="/cart"
                            aria-label="Shopping cart"
                            className="relative text-gray-700 transition-colors hover:text-orange-500"
                        >
                            <ShoppingBag size={22} />
                            <span className="absolute -right-3 -top-2 flex h-5 w-5 items-center justify-center rounded-full bg-orange-500 text-[10px] font-bold text-white">
                                {cartCount}
                            </span>
                        </Link>

                        {/* Mobile Menu */}
                        <button
                            onClick={() => setMenuOpen(!menuOpen)}
                            className="text-gray-700 lg:hidden"
                            aria-label="Toggle menu"
                            aria-expanded={menuOpen}
                        >
                            {menuOpen ? <X size={25} /> : <Menu size={25} />}
                        </button>
                    </div>
                </div>

                {/* Mobile Search */}
                <form onSubmit={handleSearch} className="relative pb-4 md:hidden">
                    <Search
                        size={18}
                        className="absolute left-4 top-3 text-gray-400"
                    />
                    <input
                        type="search"
                        placeholder="Search products..."
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        className="w-full rounded-full bg-gray-100 py-2.5 pl-11 pr-4 text-sm outline-none focus:ring-2 focus:ring-orange-400"
                    />
                </form>

                {/* Mobile Navigation */}
                {menuOpen && (
                    <nav className="flex flex-col gap-4 border-t border-gray-100 py-5 lg:hidden">
                        {navLinks.map((link) => (
                            <Link
                                key={link.name}
                                to={link.href}
                                onClick={closeMenu}
                                className="text-sm font-medium text-gray-700 transition-colors hover:text-orange-500"
                            >
                                {link.name}
                            </Link>
                        ))}

                        <div className="flex flex-wrap gap-6 border-t border-gray-100 pt-4">
                            <Link
                                to="/wishlist"
                                onClick={closeMenu}
                                className="flex items-center gap-2 text-sm text-gray-700"
                            >
                                <Heart size={18} /> Wishlist
                            </Link>

                            <Link
                                to={user ? "/profile" : "/login"}
                                onClick={closeMenu}
                                className="flex items-center gap-2 text-sm text-gray-700"
                            >
                                <User size={18} /> Account
                            </Link>

                            {user && (
                                <button
                                    onClick={handleLogout}
                                    className="flex items-center gap-2 text-sm text-red-500"
                                >
                                    <LogOut size={18} /> Logout
                                </button>
                            )}
                        </div>
                    </nav>
                )}

            </div>
        </header>
    );
};

export default Navbar;
