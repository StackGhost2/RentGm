import { v2 as cloudinary } from "cloudinary";
import type { Express } from "express";
import { AppError } from "../../shared/AppError.js";

export const uploadPropertyImageFiles = async (
  providerId: string,
  files: Express.Multer.File[],
): Promise<string[]> => {
  const {
    CLOUDINARY_CLOUD_NAME,
    CLOUDINARY_API_KEY,
    CLOUDINARY_API_SECRET,
  } = process.env;
  if (!CLOUDINARY_CLOUD_NAME || !CLOUDINARY_API_KEY || !CLOUDINARY_API_SECRET) {
    throw new AppError("Property image uploads are not configured.", 503);
  }

  cloudinary.config({
    cloud_name: CLOUDINARY_CLOUD_NAME,
    api_key: CLOUDINARY_API_KEY,
    api_secret: CLOUDINARY_API_SECRET,
    secure: true,
  });

  const uploadedImages = await Promise.allSettled(files.map((file) => new Promise<{
    url: string;
    publicId: string;
  }>((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      {
        folder: `rentgm/properties/${providerId}`,
        resource_type: "image",
        allowed_formats: ["jpg", "jpeg", "png", "webp", "avif"],
      },
      (error, result) => {
        if (error) {
          reject(error);
          return;
        }
        if (!result?.secure_url || !result.public_id) {
          reject(new Error("Cloudinary did not return the uploaded image details."));
          return;
        }
        resolve({ url: result.secure_url, publicId: result.public_id });
      },
    );
    stream.end(file.buffer);
  })));

  const uploaded = uploadedImages.flatMap((result) =>
    result.status === "fulfilled" ? [result.value] : [],
  );
  const failed = uploadedImages.find((result) => result.status === "rejected");
  if (failed?.status === "rejected") {
    await Promise.all(uploaded.map(({ publicId }) =>
      cloudinary.uploader.destroy(publicId, { resource_type: "image" }),
    ));
    throw failed.reason;
  }

  return uploaded.map(({ url }) => url);
};
