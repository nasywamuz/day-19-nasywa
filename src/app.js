import express from 'express';
import cors from 'cors';
import productRoutes from './routes/product.js';

const app = express();

// Middleware
app.use(cors());
app.use(express.json());

// Routes
app.use('/product', productRoutes);

// Health check
app.get('/health', (req, res) => {
  res.json({ status: 'ok' });
});

export default app;
