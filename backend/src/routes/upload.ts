import express from 'express';
import multer from 'multer';
import path from 'path';
import { authenticate, isAdmin } from '../middleware/auth';

const router = express.Router();

// Configure storage
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, 'uploads/');
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1e9);
    cb(null, uniqueSuffix + path.extname(file.originalname));
  }
});

const upload = multer({ 
  storage,
  limits: { fileSize: 5 * 1024 * 1024 }, // 5MB limit
  fileFilter: (req, file, cb) => {
    const allowedTypes = /jpeg|jpg|png|webp/;
    const extname = allowedTypes.test(path.extname(file.originalname).toLowerCase());
    const mimetype = allowedTypes.test(file.mimetype);
    if (extname && mimetype) {
      return cb(null, true);
    }
    cb(new Error('Samo sliki (jpeg, jpg, png, webp) se dozvoleni!'));
  }
});

router.post('/', authenticate, isAdmin, upload.single('image'), (req: any, res) => {
  if (!req.file) {
    return res.status(400).json({ message: 'Nema prikacheno slika' });
  }
  
  const imageUrl = `${process.env.PUBLIC_URL || 'http://localhost:5000'}/uploads/${req.file.filename}`;
  res.json({ url: imageUrl });
});

export default router;
