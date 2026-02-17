import React from 'react';
import { useTranslation } from 'react-i18next';
import { FiEdit2, FiTrash2, FiImage } from 'react-icons/fi';
import { formatTHB } from '../utils/currency';

const ProductCard = ({ product, onEdit, onDelete }) => {
  const { t, i18n } = useTranslation();
  const locale = i18n.language === 'th' ? 'th-TH' : 'en-US';
  const margin = product.cost_price && product.selling_price
    ? (((product.selling_price - product.cost_price) / product.cost_price) * 100).toFixed(2)
    : 0;

  const imageUrl = product.image_url
    ? `http://localhost:5000${product.image_url}`
    : null;

  return (
    <div className="bg-white rounded-lg shadow-md hover:shadow-lg transition overflow-hidden h-full flex flex-col">
      {/* Product Image */}
      <div className="h-48 bg-gray-100 relative overflow-hidden flex items-center justify-center">
        {imageUrl ? (
          <img
            src={imageUrl}
            alt={product.product_name}
            className="w-full h-full object-cover hover:scale-105 transition"
          />
        ) : (
          <div className="text-center text-gray-400">
            <FiImage className="mx-auto text-4xl mb-2" />
            <p className="text-sm">{t('common.noImage')}</p>
          </div>
        )}
        {/* Badge */}
        <div className="absolute top-2 right-2 bg-blue-600 text-white px-2 py-1 rounded-full text-xs font-semibold">
          {margin}% {t('products.margin')}
        </div>
      </div>

      {/* Product Info */}
      <div className="p-4 flex-1 flex flex-col">
        <h3 className="font-bold text-gray-900 text-sm mb-1 line-clamp-1 title-hover">
          {product.product_name}
        </h3>
        <p className="text-xs text-gray-600 mb-3 line-clamp-1">
          {t('products.sku')}: {product.barcode}
        </p>

        {/* Price Info */}
        <div className="bg-gray-50 rounded-lg p-2 mb-3 space-y-1">
          <div className="flex justify-between text-xs">
            <span className="text-gray-600">{t('products.cost')}:</span>
            <span className="font-semibold text-gray-900">{formatTHB(product.cost_price, locale)}</span>
          </div>
          <div className="flex justify-between text-xs">
            <span className="text-gray-600">{t('products.sell')}:</span>
            <span className="font-semibold text-green-600">{formatTHB(product.selling_price, locale)}</span>
          </div>
          <div className="flex justify-between text-xs border-t pt-1">
            <span className="text-gray-600">{t('products.stock')}:</span>
            <span className={`font-semibold ${product.stock_quantity > 5 ? 'text-green-600' : 'text-red-600'}`}>
              {product.stock_quantity} {product.unit}
            </span>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex gap-2 mt-auto">
          <button
            onClick={() => onEdit(product)}
            className="flex-1 bg-blue-500 hover:bg-blue-600 text-white py-2 rounded-lg text-sm font-medium flex items-center justify-center gap-1 transition"
          >
            <FiEdit2 size={14} /> {t('common.edit')}
          </button>
          <button
            onClick={() => onDelete(product._id)}
            className="flex-1 bg-red-500 hover:bg-red-600 text-white py-2 rounded-lg text-sm font-medium flex items-center justify-center gap-1 transition"
          >
            <FiTrash2 size={14} /> {t('common.delete')}
          </button>
        </div>
      </div>
    </div>
  );
};

export default ProductCard;

