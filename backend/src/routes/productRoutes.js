const express = require('express');
const {
  createProduct,
  getProducts,
  getProduct,
  updateProduct,
  deleteProduct,
  getProductByBarcode,
} = require('../controllers/productController');
const { protect, authorize } = require('../middleware/auth');
const upload = require('../middleware/multer');

const router = express.Router();

router.post('/', protect, authorize('admin'), upload.single('image'), createProduct);
router.get('/', protect, getProducts);
router.get('/barcode/:barcode', protect, getProductByBarcode);
router.get('/:id', protect, getProduct);
router.put('/:id', protect, authorize('admin'), upload.single('image'), updateProduct);
router.delete('/:id', protect, authorize('admin'), deleteProduct);

module.exports = router;
