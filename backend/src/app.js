const express = require('express');
const cors = require('cors');
const morgan = require('morgan');

const errorHandler = require('./middleware/errorHandler');
const requestContext = require('./middleware/requestContext');
const requestLogger = require('./middleware/requestLogger');
const securityHeaders = require('./middleware/securityHeaders');
const { createRateLimiter } = require('./middleware/rateLimit');

const app = express();
const apiLimiter = createRateLimiter({ windowMs: 60 * 1000, max: 300 });

app.use(requestContext);
app.use(securityHeaders);
app.use(cors());
app.use(morgan('dev'));
app.use(express.json({ limit: '1mb' }));
app.use(express.urlencoded({ extended: true, limit: '1mb' }));
app.use(requestLogger);
app.use('/api', apiLimiter);

app.use('/uploads', express.static('uploads'));

app.use('/api/auth', require('./routes/authRoutes'));
app.use('/api/categories', require('./routes/categoryRoutes'));
app.use('/api/products', require('./routes/productRoutes'));
app.use('/api/suppliers', require('./routes/supplierRoutes'));
app.use('/api/purchases', require('./routes/purchaseRoutes'));
app.use('/api/sales', require('./routes/saleRoutes'));
app.use('/api/reports', require('./routes/reportRoutes'));
app.use('/api/customers', require('./routes/customerRoutes'));
app.use('/api/discounts', require('./routes/discountRoutes'));
app.use('/api/receipts', require('./routes/receiptRoutes'));
app.use('/api/inventory/alerts', require('./routes/alertRoutes'));
app.use('/api/inventory/adjustments', require('./routes/adjustmentRoutes'));
app.use('/api/inventory/transfers', require('./routes/transferRoutes'));

app.get('/api/health', (req, res) => {
  res.json({
    success: true,
    message: 'Server is running',
    requestId: req.requestId,
  });
});

app.use((req, res) => {
  res.status(404).json({
    success: false,
    code: 'ROUTE_NOT_FOUND',
    message: 'Route not found',
    requestId: req.requestId,
  });
});

app.use(errorHandler);

module.exports = app;
