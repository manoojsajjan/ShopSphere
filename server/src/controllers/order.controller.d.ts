import type { Request, Response } from "express";
export declare const createOrder: (req: Request, res: Response) => Promise<Response<any, Record<string, any>>>;
export declare const getMyOrders: (req: Request, res: Response) => Promise<Response<any, Record<string, any>>>;
export declare const getAdminDashboardStats: (req: Request, res: Response) => Promise<void>;
export declare const getSellerOrders: (req: Request, res: Response) => Promise<Response<any, Record<string, any>>>;
export declare const updateSellerOrderItemStatus: (req: Request, res: Response) => Promise<Response<any, Record<string, any>> | undefined>;
//# sourceMappingURL=order.controller.d.ts.map