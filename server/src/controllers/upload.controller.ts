
import type { Request, Response } from "express";
import cloudinary from "../config/cloudinary.js";

const uploadToCloudinary = (file: Express.Multer.File) => {
  return new Promise<{
    url: string;
    publicId: string;
  }>((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      {
        folder: "shopsphere/products",
        resource_type: "image",
      },
      (error, result) => {
        if (error || !result) {
          return reject(
            error || new Error("Image upload failed.")
          );
        }

        resolve({
          url: result.secure_url,
          publicId: result.public_id,
        });
      }
    );

    stream.end(file.buffer);
  });
};

export const uploadProductImages = async (
  req: Request,
  res: Response
) => {
  const uploadedPublicIds: string[] = [];

  try {
    const files = req.files as Express.Multer.File[];

    if (!files || files.length === 0) {
      return res.status(400).json({
        success: false,
        message: "Please select at least one image.",
      });
    }

    const images = [];

    for (const file of files) {
      const uploaded = await uploadToCloudinary(file);

      uploadedPublicIds.push(uploaded.publicId);
      images.push(uploaded);
    }

    return res.status(200).json({
      success: true,
      message: "Images uploaded successfully!",
      images,
    });
  } catch (error) {
    // Clean up any images uploaded before a failure.
    await Promise.all(
      uploadedPublicIds.map((publicId) =>
        cloudinary.uploader.destroy(publicId).catch(() => null)
      )
    );

    console.error("Cloudinary upload error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to upload product images.",
    });
  }
};
