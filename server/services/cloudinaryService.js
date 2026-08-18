import { v2 as cloudinary } from 'cloudinary';
import fs from 'fs';
import { config } from '../config/env.js';

// Configure Cloudinary SDK
if (config.cloudinary.cloudName && config.cloudinary.apiKey && config.cloudinary.apiSecret) {
  cloudinary.config({
    cloud_name: config.cloudinary.cloudName,
    api_key: config.cloudinary.apiKey,
    api_secret: config.cloudinary.apiSecret,
    secure: true,
  });
}

export const isCloudinaryConfigured = () => {
  return Boolean(
    config.cloudinary.cloudName &&
    config.cloudinary.apiKey &&
    config.cloudinary.apiSecret
  );
};

/**
 * Uploads a local image file to Cloudinary with automatic optimization (WebP/AVIF, quality: auto).
 * @param {string} localFilePath - Path to local file
 * @param {string} customFilename - Optional public ID filename
 * @returns {Promise<{ url: string, publicId: string, secureUrl: string }>}
 */
export const uploadToCloudinary = async (localFilePath, customFilename = null) => {
  if (!isCloudinaryConfigured()) {
    throw new Error('Cloudinary credentials are not configured in environment variables.');
  }

  const options = {
    folder: config.cloudinary.folder,
    resource_type: 'image',
    transformation: [
      { width: 1600, height: 1200, crop: 'limit', quality: 'auto:good' },
    ],
  };

  if (customFilename) {
    options.public_id = customFilename.replace(/\.[^/.]+$/, '');
  }

  const result = await cloudinary.uploader.upload(localFilePath, options);

  return {
    url: result.secure_url,
    secureUrl: result.secure_url,
    publicId: result.public_id,
    width: result.width,
    height: result.height,
    format: result.format,
    bytes: result.bytes,
  };
};

/**
 * Deletes an image from Cloudinary by its public ID.
 * @param {string} publicId
 */
export const deleteFromCloudinary = async (publicId) => {
  if (!isCloudinaryConfigured() || !publicId) return;
  try {
    await cloudinary.uploader.destroy(publicId);
  } catch (error) {
    console.error('Failed to delete image from Cloudinary:', error.message);
  }
};
