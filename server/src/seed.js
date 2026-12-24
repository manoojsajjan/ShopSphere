import "dotenv/config";
import connectDB from "./config/db.js";
import Product from "./models/product.model.js";
const seedProducts = async () => {
    try {
        await connectDB();
        await Product.deleteMany({});
        await Product.insertMany([
            {
                name: "Nike Air Max",
                description: "Premium everyday running shoes.",
                price: 2999,
                originalPrice: 3999,
                category: "Shoes",
                brand: "Nike",
                images: [
                    "https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=600"
                ],
                stock: 25,
                rating: 4.5,
                isFeatured: true,
                status: "active",
            },
            {
                name: "Classic Wrist Watch",
                description: "Minimal and stylish everyday watch.",
                price: 1999,
                originalPrice: 2999,
                category: "Accessories",
                brand: "Timex",
                images: [
                    "https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=600"
                ],
                stock: 15,
                rating: 4.3,
                isFeatured: true,
                status: "active",
            },
            {
                name: "Premium Headphones",
                description: "High-quality audio with comfortable ear cushions.",
                price: 2499,
                originalPrice: 3499,
                category: "Electronics",
                brand: "Sony",
                images: [
                    "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=600"
                ],
                stock: 30,
                rating: 4.7,
                isFeatured: true,
                status: "active",
            },
            {
                name: "Smart Watch",
                description: "Modern smartwatch for everyday activities.",
                price: 3499,
                originalPrice: 4499,
                category: "Electronics",
                brand: "Samsung",
                images: [
                    "https://images.unsplash.com/photo-1546868871-7041f2a55e12?w=600"
                ],
                stock: 20,
                rating: 4.4,
                isFeatured: true,
                status: "active",
            },
        ]);
        console.log("Sample products inserted successfully");
        process.exit(0);
    }
    catch (error) {
        console.error(error);
        process.exit(1);
    }
};
seedProducts();
//# sourceMappingURL=seed.js.map