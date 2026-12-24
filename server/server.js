import "dotenv/config";
import app from "./src/app.js";
import connectDB from "./src/config/db.js";
const PORT = process.env.PORT || 5000;
const startServer = async () => {
    try {
        await connectDB();
        app.listen(PORT, () => {
            console.log(`ShopSphere server running on port ${PORT}`);
        });
    }
    catch (error) {
        console.error("Server startup failed:", error);
        process.exit(1);
    }
};
startServer();
//# sourceMappingURL=server.js.map