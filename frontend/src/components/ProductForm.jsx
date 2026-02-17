import React, { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { FiX, FiCamera } from 'react-icons/fi';
import { productAPI } from '../services/api';
import { getApiErrorMessage } from '../utils/errors';

const ProductForm = ({ product, categories, onSave, onCancel }) => {
  const { t, i18n } = useTranslation();
  const [formData, setFormData] = useState({
    product_name: '',
    barcode: '',
    category_id: '',
    cost_price: '',
    selling_price: '',
    stock_quantity: '',
    unit: 'pcs',
  });
  const [image, setImage] = useState(null);
  const [imagePreview, setImagePreview] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (product) {
      setFormData(product);
      if (product.image_url) {
        setImagePreview(`http://localhost:5000${product.image_url}`);
      }
    }
  }, [product]);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setImage(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setImagePreview(reader.result);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const formPayload = new FormData();
      formPayload.append('product_name', formData.product_name);
      formPayload.append('barcode', formData.barcode);
      formPayload.append('category_id', formData.category_id);
      formPayload.append('cost_price', formData.cost_price);
      formPayload.append('selling_price', formData.selling_price);
      formPayload.append('stock_quantity', formData.stock_quantity);
      formPayload.append('unit', formData.unit);

      if (image) {
        formPayload.append('image', image);
      }

      if (product?._id) {
        await productAPI.update(product._id, formPayload);
      } else {
        await productAPI.create(formPayload);
      }

      onSave();
    } catch (err) {
      setError(getApiErrorMessage(err, t('products.failedSaveProduct'), i18n.language));
    } finally {
      setLoading(false);
    }
  };

  const margin = formData.cost_price && formData.selling_price
    ? (((formData.selling_price - formData.cost_price) / formData.cost_price) * 100).toFixed(2)
    : 0;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-lg max-w-2xl w-full max-h-96 overflow-y-auto">
        {/* Header */}
        <div className="sticky top-0 flex justify-between items-center p-6 border-b bg-white">
          <h2 className="text-2xl font-bold text-gray-900">
            {product?._id ? t('products.edit') : t('products.create')}
          </h2>
          <button
            onClick={onCancel}
            className="text-gray-600 hover:text-gray-900 text-2xl"
          >
            <FiX />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          {error && (
            <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded">
              {error}
            </div>
          )}

          <div className="grid grid-cols-2 gap-4">
            {/* Product Name */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                {t('products.productName')} *
              </label>
              <input
                type="text"
                name="product_name"
                value={formData.product_name}
                onChange={handleInputChange}
                required
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder={t('products.productName')}
              />
            </div>

            {/* Barcode */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                {t('products.barcode')} *
              </label>
              <input
                type="text"
                name="barcode"
                value={formData.barcode}
                onChange={handleInputChange}
                required
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder={t('products.barcode')}
              />
            </div>

            {/* Category */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                {t('products.category')} *
              </label>
              <select
                name="category_id"
                value={formData.category_id}
                onChange={handleInputChange}
                required
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="">{t('products.selectCategory')}</option>
                {categories.map((cat) => (
                  <option key={cat._id} value={cat._id}>
                    {cat.category_name}
                  </option>
                ))}
              </select>
            </div>

            {/* Unit */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                {t('products.unit')}
              </label>
              <select
                name="unit"
                value={formData.unit}
                onChange={handleInputChange}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="pcs">{t('products.unitPcs')}</option>
                <option value="box">{t('products.unitBox')}</option>
                <option value="carton">{t('products.unitCarton')}</option>
                <option value="kg">{t('products.unitKg')}</option>
                <option value="liter">{t('products.unitLiter')}</option>
                <option value="meter">{t('products.unitMeter')}</option>
              </select>
            </div>

            {/* Cost Price */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                {t('products.costPrice')} *
              </label>
              <input
                type="number"
                name="cost_price"
                value={formData.cost_price}
                onChange={handleInputChange}
                required
                min="0"
                step="0.01"
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            {/* Selling Price */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                {t('products.sellingPrice')} *
              </label>
              <input
                type="number"
                name="selling_price"
                value={formData.selling_price}
                onChange={handleInputChange}
                required
                min="0"
                step="0.01"
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            {/* Stock Quantity */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                {t('products.quantity')}
              </label>
              <input
                type="number"
                name="stock_quantity"
                value={formData.stock_quantity}
                onChange={handleInputChange}
                min="0"
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            {/* Margin Display */}
            <div className="bg-blue-50 px-3 py-2 rounded-lg border border-blue-200">
              <label className="block text-sm font-medium text-gray-700 mb-1">
                {t('products.margin')}
              </label>
              <p className="text-lg font-bold text-blue-600">{margin}%</p>
            </div>
          </div>

          {/* Image Upload Section */}
          <div className="border-t pt-4">
            <label className="block text-sm font-medium text-gray-700 mb-3">
              {t('products.productImage')}
            </label>
            <div className="flex gap-4">
              {/* Image Preview */}
              <div className="w-32 h-32 bg-gray-100 rounded-lg border-2 border-dashed border-gray-300 flex items-center justify-center overflow-hidden">
                {imagePreview ? (
                  <img src={imagePreview} alt="preview" className="w-full h-full object-cover" />
                ) : (
                  <div className="text-center text-gray-400">
                    <FiCamera className="mx-auto mb-1 text-2xl" />
                    <p className="text-xs">{t('common.noImage')}</p>
                  </div>
                )}
              </div>

              {/* Upload Input */}
              <div className="flex-1 flex flex-col justify-center">
                <label className="block">
                  <div className="border-2 border-dashed border-gray-300 rounded-lg px-4 py-6 text-center hover:border-blue-500 cursor-pointer transition">
                    <FiCamera className="mx-auto text-2xl text-gray-400 mb-2" />
                    <p className="text-sm text-gray-600">
                      {t('products.clickUploadImage')}
                    </p>
                    <p className="text-xs text-gray-400 mt-1">{t('products.imageFormats')}</p>
                  </div>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleImageChange}
                    className="hidden"
                  />
                </label>
              </div>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex gap-3 pt-4 border-t">
            <button
              type="submit"
              disabled={loading}
              className="flex-1 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 disabled:bg-gray-400"
            >
              {loading ? t('common.loading') : t('common.save')}
            </button>
            <button
              type="button"
              onClick={onCancel}
              className="flex-1 bg-gray-300 text-gray-800 px-4 py-2 rounded-lg hover:bg-gray-400"
            >
              {t('common.cancel')}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default ProductForm;
