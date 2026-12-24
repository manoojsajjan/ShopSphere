
import { useEffect, useState } from "react";
import type { ChangeEvent, FormEvent } from "react";
import axios from "axios";
import {
  ArrowLeft,
  ImagePlus,
  Loader2,
  Package,
  X,
} from "lucide-react";
import {
  Link,
  useNavigate,
  useParams,
} from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import type { Product } from "../types/product";;


const API_URL = import.meta.env.VITE_API_URL;

interface SellerProduct extends Product {
  approvalStatus?: "pending" | "approved" | "rejected";
}

interface ProductForm {
  name: string;
  description: string;
  price: string;
  originalPrice: string;
  category: string;
  brand: string;
  images: string;
  stock: string;
}

const initialForm: ProductForm = {
  name: "",
  description: "",
  price: "",
  originalPrice: "",
  category: "",
  brand: "",
  images: "",
  stock: "",
};

const SellerProductFormPage = () => {
  const { token, user } = useAuth();
  const navigate = useNavigate();
  const { id } = useParams();

  const isEditMode = Boolean(id);

  const [form, setForm] = useState<ProductForm>(initialForm);
  const [loading, setLoading] = useState(isEditMode);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [selectedImages, setSelectedImages] = useState<File[]>([]);
  const [imagePreviews, setImagePreviews] = useState<string[]>([]);
  const [uploadingImages, setUploadingImages] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);



  useEffect(() => {
    const previews = selectedImages.map((file) =>
      URL.createObjectURL(file)
    );

    setImagePreviews(previews);

    return () => {
      previews.forEach((url) => URL.revokeObjectURL(url));
    };
  }, [selectedImages]);

  const handleImageSelect = (
    event: React.ChangeEvent<HTMLInputElement>
  ) => {
    const files = Array.from(event.target.files || []);

    if (selectedImages.length + files.length > 5) {
      alert("You can upload a maximum of 5 images.");
      event.target.value = "";
      return;
    }

    const allowedTypes = [
      "image/jpeg",
      "image/png",
      "image/webp",
    ];

    const invalidFile = files.find(
      (file) =>
        !allowedTypes.includes(file.type) ||
        file.size > 5 * 1024 * 1024
    );

    if (invalidFile) {
      alert("Select JPG, PNG or WEBP images under 5 MB each.");
      event.target.value = "";
      return;
    }

    setSelectedImages((previous) => [
      ...previous,
      ...files,
    ]);

    event.target.value = "";
  };

  const removeSelectedImage = (index: number) => {
    setSelectedImages((previous) =>
      previous.filter((_, i) => i !== index)
    );
  };



  const uploadImagesToCloudinary = async (): Promise<string[]> => {
    if (selectedImages.length === 0) {
      return [];
    }

    const formData = new FormData();

    selectedImages.forEach((file) => {
      formData.append("images", file);
    });

    setUploadingImages(true);
    setUploadProgress(0);

    try {
      const response = await axios.post(
        `${API_URL}/uploads/images`,
        formData,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
          onUploadProgress: (progressEvent) => {
            if (progressEvent.total) {
              setUploadProgress(
                Math.round(
                  (progressEvent.loaded * 100) /
                  progressEvent.total
                )
              );
            }
          },
        }
      );

      return response.data.images.map(
        (image: { url: string }) => image.url
      );
    } finally {
      setUploadingImages(false);
    }
  };



  useEffect(() => {
    const fetchProduct = async () => {
      if (!id || !token) {
        setLoading(false);
        return;
      }

      try {
        const response = await axios.get(
          `${API_URL}/products/seller/mine`,
          {
            headers: { Authorization: `Bearer ${token}` },
          }
        );

        const product: SellerProduct | undefined =
          (response.data.products || []).find(
            (item: SellerProduct) => item._id === id
          );

        if (!product) {
          setError("Product not found or access denied.");
          return;
        }

        setForm({
          name: product.name,
          description: product.description,
          price: String(product.price),
          originalPrice: String(product.originalPrice),
          category: product.category,
          brand: product.brand,
          images: product.images.join(", "),
          stock: String(product.stock),
        });
      } catch (err) {
        console.error(err);
        setError("Unable to load product details.");
      } finally {
        setLoading(false);
      }
    };

    fetchProduct();
  }, [id, token]);

  const handleChange = (
    e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    setForm((previous) => ({
      ...previous,
      [e.target.name]: e.target.value,
    }));
  };


  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (submitting) return;

    setError("");
    setSuccess("");

    const existingImages = form.images
      .split(",")
      .map((image) => image.trim())
      .filter(Boolean);

    const totalImages = existingImages.length + selectedImages.length;

    const price = Number(form.price);
    const originalPrice = Number(form.originalPrice);
    const stock = Number(form.stock);

    // Validate form
    if (
      !form.name.trim() ||
      !form.description.trim() ||
      !form.category.trim() ||
      !form.brand.trim() ||
      totalImages === 0 ||
      totalImages > 5 ||
      !Number.isFinite(price) ||
      price < 0 ||
      !Number.isFinite(originalPrice) ||
      originalPrice < 0 ||
      !Number.isInteger(stock) ||
      stock < 0
    ) {
      setError(
        "Please complete all fields and select at least one image (maximum 5)."
      );
      return;
    }

    if (!token) {
      setError("Your session has expired. Please log in again.");
      return;
    }

    setSubmitting(true);

    try {
      // Upload newly selected images first
      const uploadedImageUrls = await uploadImagesToCloudinary();

      const finalImages = [...existingImages, ...uploadedImageUrls];

      if (finalImages.length === 0 || finalImages.length > 5) {
        throw new Error("Please select between 1 and 5 product images.");
      }

      const payload = {
        name: form.name.trim(),
        description: form.description.trim(),
        price,
        originalPrice,
        category: form.category.trim(),
        brand: form.brand.trim(),
        images: finalImages,
        stock,
      };

      // Submit product to backend
      const response = isEditMode
        ? await axios.patch(
          `${API_URL}/products/seller/${id}`,
          payload,
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }
        )
        : await axios.post(
          `${API_URL}/products/seller`,
          payload,
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }
        );

      // Only navigate after the backend confirms success
      if (response.data.success === false) {
        throw new Error(response.data.message || "Unable to save product.");
      }

      navigate("/seller/products", {
        replace: true,
        state: {
          message: isEditMode
            ? "Product updated and submitted for admin approval."
            : "Product submitted successfully! Waiting for admin approval.",
        },
      });
    } catch (err) {
      if (axios.isAxiosError(err)) {
        setError(
          err.response?.data?.message ||
          "The server could not complete your request. Please try again."
        );
      } else {
        setError(
          err instanceof Error
            ? err.message
            : "Something went wrong. Please try again."
        );
      }
    } finally {
      // Always stop the loading state
      setSubmitting(false);
    }
  };


  if (user?.role !== "seller") {
    return (
      <div className="px-5 py-24 text-center">
        <Package className="mx-auto text-orange-500" size={45} />
        <h1 className="mt-4 text-2xl font-bold">Seller Access Required</h1>
        <p className="mt-2 text-gray-500">
          Only approved sellers can manage products.
        </p>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <Loader2 className="animate-spin text-orange-500" size={35} />
      </div>
    );
  }

  return (
    <main className="min-h-screen bg-gray-50 px-5 py-10">
      <div className="mx-auto max-w-4xl">

        <Link
          to="/seller/products"
          className="mb-6 inline-flex items-center gap-2 text-sm font-semibold text-gray-500 hover:text-orange-500"
        >
          <ArrowLeft size={17} /> Back to My Products
        </Link>

        <div className="rounded-3xl border border-gray-100 bg-white p-6 shadow-sm md:p-9">
          <div className="mb-8">
            <p className="text-sm font-semibold uppercase tracking-widest text-orange-500">
              Seller Center
            </p>
            <h1 className="mt-2 text-3xl font-extrabold text-gray-900">
              {isEditMode ? "Edit Product" : "Add New Product"}
            </h1>
            <p className="mt-2 text-gray-500">
              {isEditMode
                ? "Update your product information."
                : "Add product details to submit your listing for approval."}
            </p>
          </div>

          {error && (
            <div className="mb-5 rounded-xl bg-red-50 p-4 text-sm text-red-600">
              {error}
            </div>
          )}

          {success && (
            <div className="mb-5 rounded-xl bg-green-50 p-4 text-sm text-green-700">
              {success}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-6">

            <div>
              <label className="mb-2 block text-sm font-semibold text-gray-700">
                Product Name
              </label>
              <input
                required
                name="name"
                value={form.name}
                onChange={handleChange}
                placeholder="Enter product name"
                className="w-full rounded-xl border border-gray-200 px-4 py-3 outline-none focus:border-orange-500 focus:ring-2 focus:ring-orange-100"
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-semibold text-gray-700">
                Product Description
              </label>
              <textarea
                required
                name="description"
                rows={5}
                value={form.description}
                onChange={handleChange}
                placeholder="Describe your product..."
                className="w-full resize-none rounded-xl border border-gray-200 px-4 py-3 outline-none focus:border-orange-500 focus:ring-2 focus:ring-orange-100"
              />
            </div>

            <div className="grid gap-5 sm:grid-cols-2">
              <div>
                <label className="mb-2 block text-sm font-semibold text-gray-700">
                  Selling Price (₹)
                </label>
                <input
                  required
                  type="number"
                  min="0"
                  step="0.01"
                  name="price"
                  value={form.price}
                  onChange={handleChange}
                  placeholder="1999"
                  className="w-full rounded-xl border border-gray-200 px-4 py-3 outline-none focus:border-orange-500"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold text-gray-700">
                  Original Price (₹)
                </label>
                <input
                  required
                  type="number"
                  min="0"
                  step="0.01"
                  name="originalPrice"
                  value={form.originalPrice}
                  onChange={handleChange}
                  placeholder="2499"
                  className="w-full rounded-xl border border-gray-200 px-4 py-3 outline-none focus:border-orange-500"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold text-gray-700">
                  Category
                </label>
                <input
                  required
                  name="category"
                  value={form.category}
                  onChange={handleChange}
                  placeholder="Electronics"
                  className="w-full rounded-xl border border-gray-200 px-4 py-3 outline-none focus:border-orange-500"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold text-gray-700">
                  Brand
                </label>
                <input
                  required
                  name="brand"
                  value={form.brand}
                  onChange={handleChange}
                  placeholder="Brand name"
                  className="w-full rounded-xl border border-gray-200 px-4 py-3 outline-none focus:border-orange-500"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold text-gray-700">
                  Available Stock
                </label>
                <input
                  required
                  type="number"
                  min="0"
                  step="1"
                  name="stock"
                  value={form.stock}
                  onChange={handleChange}
                  placeholder="25"
                  className="w-full rounded-xl border border-gray-200 px-4 py-3 outline-none focus:border-orange-500"
                />
              </div>
            </div>


            <div className="space-y-4">
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  Product Images
                </label>

                <label className="flex flex-col items-center justify-center border-2 border-dashed border-gray-300 rounded-xl p-8 cursor-pointer hover:border-orange-400 hover:bg-orange-50 transition">
                  <ImagePlus size={36} className="text-orange-500 mb-3" />

                  <span className="font-semibold text-gray-700">
                    Click to upload product images
                  </span>

                  <span className="text-sm text-gray-500 mt-1">
                    JPG, PNG or WEBP · Maximum 5 images · 5 MB each
                  </span>

                  <input
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    multiple
                    className="hidden"
                    onChange={handleImageSelect}
                  />
                </label>
              </div>

              {imagePreviews.length > 0 && (
                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-4">
                  {imagePreviews.map((preview, index) => (
                    <div key={preview} className="relative group">
                      <img
                        src={preview}
                        alt={`Selected product ${index + 1}`}
                        className="w-full h-28 object-cover rounded-lg border"
                      />

                      <button
                        type="button"
                        onClick={() => removeSelectedImage(index)}
                        className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full p-1"
                      >
                        <X size={15} />
                      </button>
                    </div>
                  ))}
                </div>
              )}

              <p className="text-sm text-gray-500">
                {selectedImages.length} of 5 new images selected.
              </p>

              {uploadingImages && (
                <div>
                  <div className="flex justify-between text-sm mb-2">
                    <span>Uploading images...</span>
                    <span>{uploadProgress}%</span>
                  </div>

                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div
                      className="bg-orange-500 h-2 rounded-full transition-all"
                      style={{ width: `${uploadProgress}%` }}
                    />
                  </div>
                </div>
              )}
            </div>


            <div className="rounded-xl bg-orange-50 p-4 text-sm leading-6 text-orange-700">
              Your product will be submitted for admin approval.
              It will appear in the customer shop only after approval.
            </div>

            <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
              <Link
                to="/seller/products"
                className="rounded-xl border border-gray-200 px-6 py-3 text-center font-semibold text-gray-600 hover:bg-gray-50"
              >
                Cancel
              </Link>

              <button
                type="submit"
                disabled={submitting}
                className="flex items-center justify-center gap-2 rounded-xl bg-orange-500 px-7 py-3 font-semibold text-white transition hover:bg-orange-600 disabled:opacity-60"
              >
                {submitting && (
                  <Loader2 size={18} className="animate-spin" />
                )}
                {submitting
                  ? "Saving..."
                  : isEditMode
                    ? "Update Product"
                    : "Submit Product"}
              </button>
            </div>
          </form>
        </div>
      </div>
    </main>
  );
};

export default SellerProductFormPage;
