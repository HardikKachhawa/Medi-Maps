import dotenv from 'dotenv';
dotenv.config();

export const config = {
  port: process.env.PORT || 5000,
  mongoUri: process.env.MONGODB_URI || 'mongodb://localhost:27017/medimaps',
  nodeEnv: process.env.NODE_ENV || 'development',
  jwt: {
    secret: process.env.JWT_SECRET || 'fallback_secret_change_this',
    refreshSecret: process.env.JWT_REFRESH_SECRET || 'fallback_refresh_secret',
    expiresIn: process.env.JWT_EXPIRES_IN || '7d',
    refreshExpiresIn: process.env.JWT_REFRESH_EXPIRES_IN || '30d',
  },
  admin: {
    email: process.env.ADMIN_EMAIL || 'admin@medimaps.edu',
    password: process.env.ADMIN_PASSWORD || 'Admin@123456',
  },
  clientUrl: process.env.CLIENT_URL || 'http://localhost:5173',
  upload: {
    maxFileSize: parseInt(process.env.MAX_FILE_SIZE) || 10 * 1024 * 1024, // 10MB
    uploadPath: process.env.UPLOAD_PATH || './uploads',
  },
  cloudinary: {
    cloudName: process.env.CLOUDINARY_CLOUD_NAME || '',
    apiKey: process.env.CLOUDINARY_API_KEY || '',
    apiSecret: process.env.CLOUDINARY_API_SECRET || '',
    folder: process.env.CLOUDINARY_FOLDER || 'medimaps',
  },
  // Pixel-to-meter calibration factor for campus map
  // Map is 1000x1000 pixel units. Campus estimated ~750m across.
  // Therefore 1 pixel unit ≈ 0.75 meters
  mapCalibration: {
    pixelsPerMeter: 1 / 0.75, // ~1.33 pixels per meter
    walkingSpeedKmh: 5,        // 5 km/h = 83.3 m/min
  },
};
