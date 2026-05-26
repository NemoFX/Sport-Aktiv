import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import authRoutes from './routes/auth';
import productRoutes from './routes/products';
import categoryRoutes from './routes/categories';
import orderRoutes from './routes/orders';
import settingsRoutes from './routes/settings';
import userRoutes from './routes/users';
import wishlistRoutes from './routes/wishlist';
import uploadRoutes from './routes/upload';
import path from 'path';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors({
  origin: [
    'https://sportaktivshop.com',
    'https://www.sportaktivshop.com',
    'http://sportaktivshop.com',
    'http://www.sportaktivshop.com',
    'http://sportaktivshop.com:3000',
    'http://www.sportaktivshop.com:3000',
    'http://localhost:3000'
  ],
  credentials: true
}));
app.use(express.json());
app.use('/uploads', express.static(path.join(__dirname, '../uploads')));

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/products', productRoutes);
app.use('/api/categories', categoryRoutes);
app.use('/api/orders', orderRoutes);
app.use('/api/settings', settingsRoutes);
app.use('/api/users', userRoutes);
app.use('/api/wishlist', wishlistRoutes);
app.use('/api/upload', uploadRoutes);

app.get('/', (req, res) => {
  res.send('SportAktiv API is running...');
});

app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});
