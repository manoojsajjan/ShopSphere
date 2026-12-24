import User from "../models/user.model.js";
import jwt from "jsonwebtoken";
export const protect = async (req, res, next) => {
    try {
        const authorization = req.headers.authorization;
        if (!authorization?.startsWith("Bearer ")) {
            return res.status(401).json({
                success: false,
                message: "Authentication required.",
            });
        }
        const token = authorization.split(" ")[1];
        const secret = process.env.JWT_SECRET;
        if (!secret || !token) {
            return res.status(401).json({
                success: false,
                message: "Invalid authentication.",
            });
        }
        const decoded = jwt.verify(token, secret);
        if (typeof decoded !== "object" ||
            !decoded ||
            typeof decoded.userId !== "string") {
            return res.status(401).json({
                success: false,
                message: "Invalid token.",
            });
        }
        req.userId = decoded.userId;
        const user = await User.findById(req.userId);
        if (!user || user.isActive === false) {
            return res.status(403).json({
                success: false,
                message: "Your account is blocked or unavailable.",
            });
        }
        next();
    }
    catch {
        return res.status(401).json({
            success: false,
            message: "Session expired. Please log in again.",
        });
    }
};
export const authorizeRoles = (...allowedRoles) => {
    return async (req, res, next) => {
        try {
            if (!req.userId) {
                return res.status(401).json({
                    success: false,
                    message: "Authentication required.",
                });
            }
            const user = await User.findById(req.userId).select("role");
            if (!user || !allowedRoles.includes(user.role)) {
                return res.status(403).json({
                    success: false,
                    message: "You do not have permission to access this resource.",
                });
            }
            next();
        }
        catch (error) {
            console.error(error);
            return res.status(500).json({
                success: false,
                message: "Authorization failed.",
            });
        }
    };
};
//# sourceMappingURL=auth.middleware.js.map