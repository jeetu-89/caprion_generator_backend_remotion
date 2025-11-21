import { v2 as cloudinary } from "cloudinary";
import streamifier from "streamifier";
import { config } from "../config";

cloudinary.config({
  cloud_name: config.CLOUDINARY.cloudName,
  api_key: config.CLOUDINARY.apiKey,
  api_secret: config.CLOUDINARY.apiSecret,
});

/**
 * Upload a local file path or a buffer to Cloudinary.
 * For caption files we use resource_type: "raw"
 */
export async function uploadFilePathToCloudinary(filePath: string, options: any = {}) {
  return cloudinary.uploader.upload(filePath, {
    resource_type: "raw",
    folder: "captions",
    ...options,
  });
}

export async function uploadBufferToCloudinary(buffer: Buffer, publicId?: string) {
  return new Promise<any>((resolve, reject) => {
    const uploadStream = cloudinary.uploader.upload_stream(
      {
        resource_type: "video",
        folder: "videos",
        public_id: publicId ? publicId.replace(/\.[^/.]+$/, "") : undefined,
        overwrite: false,
      },
      (error, result) => {
        if (error) return reject(error);
        resolve(result);
      }
    );
    streamifier.createReadStream(buffer).pipe(uploadStream);
  });
}
