import type { Request, Response } from "express";
export declare const getProducts: (req: Request, res: Response) => Promise<Response<any, Record<string, any>>>;
export declare const getProductById: (req: Request, res: Response) => Promise<void>;
export declare const getMySellerProducts: (req: Request, res: Response) => Promise<Response<any, Record<string, any>>>;
export declare const createSellerProduct: (req: Request, res: Response) => Promise<Response<any, Record<string, any>>>;
export declare const updateSellerProduct: (req: Request, res: Response) => Promise<Response<any, Record<string, any>>>;
export declare const deleteSellerProduct: (req: Request, res: Response) => Promise<Response<any, Record<string, any>>>;
export declare const getProductsForAdmin: (req: Request, res: Response) => Promise<void>;
export declare const reviewProduct: (req: Request, res: Response) => Promise<Response<any, Record<string, any>> | undefined>;
//# sourceMappingURL=product.controller.d.ts.map