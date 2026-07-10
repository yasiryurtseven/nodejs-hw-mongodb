import { v2 as cloudinary } from 'cloudinary';
import fs from 'fs/promises';
import dotenv from 'dotenv';

dotenv.config();

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

export const uploadToCloudinary = async (filePath) => {
  try {
    const result = await cloudinary.uploader.upload(filePath, {
      folder: 'contacts',
    });

    await fs.unlink(filePath);

    return result.secure_url;
  } catch (error) {
    try {
      await fs.promises.unlink(filePath); // Üstte yarım kalan silme işini burada tamamlıyoruz
    } catch {
      // Eğer dosya zaten hiç oluşmadıysa veya başka bir sebepten silinemiyorsa
      // buradaki hatayı görmezden gel diyoruz.
    }
    throw error; // Asıl Cloudinary hatasını controller'a fırlatıyoruz.
  }
};
