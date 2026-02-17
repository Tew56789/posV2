import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { productAPI, saleAPI, receiptAPI } from '../services/api';
import { FiArrowLeft, FiPlus, FiX, FiSearch } from 'react-icons/fi';
import LanguageSwitcher from '../components/LanguageSwitcher';
import DiscountPanel from '../components/DiscountPanel';
import ReceiptPrinter from '../components/ReceiptPrinter';
import { formatTHB } from '../utils/currency';
import { getApiErrorMessage } from '../utils/errors';
import { getStoredUser } from '../utils/auth';

const Sales = () => {
  const [products, setProducts] = useState([]);
  const [cart, setCart] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [paymentMethod, setPaymentMethod] = useState('cash');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [barcode, setBarcode] = useState('');
  const [receipt, setReceipt] = useState(null);
  const [showReceipt, setShowReceipt] = useState(false);
  const [discountInfo, setDiscountInfo] = useState({ amount: 0, couponId: null });
  const navigate = useNavigate();
  const { t, i18n } = useTranslation();
  const locale = i18n.language === 'th' ? 'th-TH' : 'en-US';

  const fetchProducts = useCallback(async () => {
    try {
      const response = await productAPI.getAll();
      setProducts(response.data.data);
    } catch (err) {
      setError(t('sales.failedLoadProducts'));
    }
  }, [t]);

  useEffect(() => {
    fetchProducts();
  }, [fetchProducts]);

  const handleAddToCart = (product) => {
    if (product.stock_quantity <= 0) {
      setError(`${product.product_name} ${t('common.outOfStock').toLowerCase()}`);
      return;
    }

    const existingItem = cart.find((item) => item._id === product._id);
    if (existingItem) {
      if (existingItem.quantity >= product.stock_quantity) {
        setError(`${t('common.cannotAdd')} ${product.product_name}`);
        return;
      }
      setCart(
        cart.map((item) =>
          item._id === product._id
            ? { ...item, quantity: item.quantity + 1 }
            : item
        )
      );
    } else {
      setCart([...cart, { ...product, quantity: 1 }]);
    }
    setError('');
  };

  const handleUpdateQuantity = (productId, quantity) => {
    if (quantity <= 0) {
      setCart(cart.filter((item) => item._id !== productId));
    } else {
      const product = products.find((p) => p._id === productId);
      if (quantity > product?.stock_quantity) {
        setError(t('sales.cannotExceedStockQuantity'));
        return;
      }
      setCart(
        cart.map((item) =>
          item._id === productId ? { ...item, quantity } : item
        )
      );
    }
    setError('');
  };

  const handleRemoveFromCart = (productId) => {
    setCart(cart.filter((item) => item._id !== productId));
  };

  const handleBarcodeSearch = async (e) => {
    if (e.key === 'Enter' && barcode) {
      try {
        const response = await productAPI.getByBarcode(barcode);
        handleAddToCart(response.data.data);
        setBarcode('');
      } catch (err) {
        setError(t('sales.productNotFound'));
      }
    }
  };

  const handleCompleteSale = async () => {
    if (cart.length === 0) {
      setError(t('sales.cartEmpty'));
      return;
    }

    setLoading(true);
    try {
      const cartTotal = subtotalAmount;
      const finalAmountValue = Math.max(0, cartTotal - (discountInfo.amount || 0));
      const amountPaid = finalAmountValue; // In real implementation, ask user for amount paid
      const changeAmount = amountPaid - finalAmountValue;

      const saleItems = cart.map((item) => ({
        product_id: item._id,
        quantity: item.quantity,
        price: item.selling_price,
      }));

      const saleResponse = await saleAPI.create({
        items: saleItems,
        payment_method: paymentMethod,
      });

      // Create receipt
      const receiptData = {
        sale_id: saleResponse.data.data._id,
        total_amount: cartTotal,
        discount_amount: discountInfo.amount,
        final_amount: finalAmountValue,
        payment_method: paymentMethod,
        amount_paid: amountPaid,
        change_amount: changeAmount > 0 ? changeAmount : 0,
        items: cart.map((item) => ({
          product_id: item._id,
          product_name: item.product_name,
          quantity: item.quantity,
          price: item.selling_price,
          subtotal: item.selling_price * item.quantity,
        })),
        created_by: getStoredUser()?._id || null,
      };

      try {
        const receiptResponse = await receiptAPI.create(receiptData);
        if (receiptResponse?.data?.success) {
          setReceipt(receiptResponse.data.data);
        }
      } catch (receiptErr) {
        console.log('Receipt creation optional', receiptErr);
        setReceipt(receiptData);
      }

      setShowReceipt(true);
      fetchProducts();
    } catch (err) {
      setError(getApiErrorMessage(err, t('sales.failedCompleteSale'), i18n.language));
    } finally {
      setLoading(false);
    }
  };

  const filteredProducts = useMemo(
    () => products.filter(
      (p) =>
        p.product_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        p.barcode.toLowerCase().includes(searchTerm.toLowerCase())
    ),
    [products, searchTerm]
  );
  const cartLineCount = useMemo(() => cart.length, [cart]);
  const cartQuantityTotal = useMemo(() => cart.reduce((sum, item) => sum + item.quantity, 0), [cart]);
  const subtotalAmount = useMemo(() => cart.reduce((sum, item) => sum + item.selling_price * item.quantity, 0), [cart]);
  const finalAmount = useMemo(() => subtotalAmount - (discountInfo.amount || 0), [subtotalAmount, discountInfo.amount]);

  return (
    <div className="flex h-screen bg-gray-100">
      {/* Products List */}
      <div className="flex-1 flex flex-col">
        <header className="bg-blue-600 text-white p-4 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <button
              onClick={() => navigate('/dashboard')}
              className="hover:bg-blue-700 p-2 rounded-lg transition"
            >
              <FiArrowLeft size={24} />
            </button>
            <h1 className="text-2xl font-bold">{t('sales.title')}</h1>
          </div>
          <LanguageSwitcher />
        </header>

        <div className="p-6 border-b border-gray-200 bg-white">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">{t('sales.scanBarcode')}</label>
              <input
                type="text"
                value={barcode}
                onChange={(e) => setBarcode(e.target.value)}
                onKeyPress={handleBarcodeSearch}
                placeholder={t('sales.scanBarcodePlaceholder')}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                autoFocus
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">{t('sales.searchProduct')}</label>
              <div className="relative">
                <FiSearch className="absolute right-3 top-2.5 text-gray-400" />
                <input
                  type="text"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  placeholder={t('sales.searchProductsPlaceholder')}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                />
              </div>
            </div>
          </div>
          {error && <p className="text-red-600 text-sm mt-2">{error}</p>}
        </div>

        <div className="flex-1 overflow-y-auto p-6">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredProducts.map((product) => (
              <div key={product._id} className="bg-white rounded-lg shadow-md hover:shadow-xl transition-all duration-300 overflow-hidden group">
                {/* Product Image */}
                <div className="relative w-full h-48 bg-gray-200 overflow-hidden">
                  {product.image_url ? (
                    <img 
                      src={`http://localhost:5000${product.image_url}`}
                      alt={product.product_name}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                      onError={(e) => {
                        e.target.src = 'data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"%3E%3Crect fill="%23e5e7eb" width="100" height="100"/%3E%3C/svg%3E';
                      }}
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-gray-400">
                      <svg className="w-12 h-12" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                      </svg>
                    </div>
                  )}
                  {product.stock_quantity > 0 && (
                    <div className="absolute top-2 right-2 bg-green-500 text-white px-2 py-1 rounded text-xs font-semibold">
                      {product.stock_quantity} {t('sales.inStock')}
                    </div>
                  )}
                  {product.stock_quantity <= 0 && (
                    <div className="absolute inset-0 bg-black bg-opacity-50 flex items-center justify-center">
                      <span className="text-white font-bold">{t('common.outOfStock')}</span>
                    </div>
                  )}
                </div>

                {/* Product Info */}
                <div className="p-4">
                  <h3 className="font-semibold text-gray-800 mb-2 truncate">{product.product_name}</h3>
                  <p className="text-xs text-gray-500 mb-3">{t('sales.barcodeLabel')}: {product.barcode}</p>
                  
                  {/* Price */}
                  <div className="flex justify-between items-end mb-4">
                    <div>
                      <p className="text-xs text-gray-600">{t('sales.priceLabel')}</p>
                      <p className="text-lg font-bold text-blue-600">{formatTHB(product.selling_price, locale)}</p>
                    </div>
                    <div className="text-right">
                      <p className="text-xs text-gray-600">{t('products.margin')}</p>
                      <p className="text-sm font-semibold text-green-600">
                        {product.cost_price ? (((product.selling_price - product.cost_price) / product.cost_price * 100).toFixed(0)) : '0'}%
                      </p>
                    </div>
                  </div>

                  {/* Button */}
                  <button
                    onClick={() => handleAddToCart(product)}
                    disabled={product.stock_quantity <= 0 || loading}
                    className="w-full bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 text-white py-2 rounded-lg flex items-center justify-center gap-2 transition disabled:opacity-50 disabled:cursor-not-allowed font-medium"
                  >
                    <FiPlus /> {t('sales.addToCart')}
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Cart Sidebar */}
      <aside className="w-[420px] xl:w-[460px] bg-gradient-to-b from-gray-50 to-white border-l border-gray-200 flex flex-col shadow-lg">
        <div className="p-4 border-b border-gray-200 bg-gradient-to-r from-blue-700 to-blue-800 text-white">
          <h2 className="text-xl font-bold">{t('sales.cart')}</h2>
          <div className="mt-2 flex items-center gap-2 text-xs">
            <span className="px-2 py-1 rounded-full bg-white/20">{cartLineCount} {t('sales.lineItems')}</span>
            <span className="px-2 py-1 rounded-full bg-white/20">{cartQuantityTotal} {t('sales.totalQty')}</span>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-3 space-y-2">
          {cart.length === 0 ? (
            <div className="text-center py-28 px-6 min-h-[420px] flex flex-col items-center justify-center">
              <svg className="w-32 h-32 mx-auto text-gray-300 mb-7" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" />
              </svg>
              <p className="text-gray-500 text-3xl font-semibold">{t('sales.cartEmpty')}</p>
              <p className="text-lg text-gray-400 mt-3">{t('sales.addProductsToBegin')}</p>
            </div>
          ) : (
            cart.map((item) => (
              <div key={item._id} className="bg-white border border-gray-200 p-3 rounded-xl hover:border-blue-300 hover:shadow-sm transition-all duration-200">
                {/* Product Image Thumbnail */}
                {item.image_url && (
                  <div className="w-full h-14 bg-gray-100 rounded-lg mb-2 overflow-hidden">
                    <img 
                      src={`http://localhost:5000${item.image_url}`}
                      alt={item.product_name}
                      className="w-full h-full object-cover"
                    />
                  </div>
                )}
                
                <div className="flex justify-between items-start mb-2">
                  <div className="flex-1">
                    <p className="font-semibold text-gray-900 text-sm truncate">{item.product_name}</p>
                    <p className="text-xs text-gray-600 mt-1">{formatTHB(item.selling_price, locale)} {t('sales.each')}</p>
                    <p className="text-[11px] text-gray-500 mt-1">{t('products.stock')}: {item.stock_quantity}</p>
                  </div>
                  <button
                    onClick={() => handleRemoveFromCart(item._id)}
                    className="text-red-600 hover:text-red-700 hover:bg-red-50 p-1.5 rounded transition ml-2 flex-shrink-0"
                  >
                    <FiX size={14} />
                  </button>
                </div>

                {/* Quantity Control */}
                <div className="flex items-center justify-between gap-2 bg-gray-50 p-1.5 rounded-lg">
                  <button
                    onClick={() => handleUpdateQuantity(item._id, item.quantity - 1)}
                    className="w-8 h-8 bg-red-100 text-red-600 hover:bg-red-200 rounded font-semibold text-sm transition"
                  >
                      -
                  </button>
                  <input
                    type="number"
                    min="1"
                    max={item.stock_quantity}
                    value={item.quantity}
                    onChange={(e) =>
                      handleUpdateQuantity(item._id, parseInt(e.target.value) || 0)
                    }
                    className="w-12 px-1 py-1 border border-gray-300 rounded text-center text-sm font-semibold focus:ring-2 focus:ring-blue-500"
                  />
                  <button
                    onClick={() => handleUpdateQuantity(item._id, item.quantity + 1)}
                    className="w-8 h-8 bg-green-100 text-green-600 hover:bg-green-200 rounded font-semibold text-sm transition disabled:opacity-50"
                    disabled={item.quantity >= item.stock_quantity}
                  >
                    +
                  </button>
                </div>

                {/* Subtotal */}
                <div className="mt-3 pt-3 border-t border-gray-200 flex justify-between items-center">
                  <span className="text-xs text-gray-600">{t('common.subtotal')}:</span>
                  <p className="font-bold text-blue-600">{formatTHB(item.selling_price * item.quantity, locale)}</p>
                </div>
              </div>
            ))
          )}
        </div>

        <div className="border-t border-gray-200 p-3 space-y-3 bg-white">
          {/* Discount Panel */}
          <DiscountPanel
            cartTotal={subtotalAmount}
            onDiscountApply={(info) =>
              setDiscountInfo({
                amount: info?.amount ?? info?.discountAmount ?? 0,
                couponId: info?.couponId ?? null,
              })
            }
          />

          {/* Payment Method */}
          <div>
            <label className="block text-xs font-medium text-gray-700 mb-1.5">{t('sales.paymentMethod')}</label>
            <select
              value={paymentMethod}
              onChange={(e) => setPaymentMethod(e.target.value)}
              className="w-full px-2.5 py-1.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-xs"
            >
              <option value="cash">{t('sales.cash')}</option>
              <option value="card">{t('sales.card')}</option>
              <option value="bank_transfer">{t('sales.bankTransfer')}</option>
              <option value="cheque">{t('sales.cheque')}</option>
            </select>
          </div>

          {/* Total Amount Box */}
          <div className="bg-gradient-to-br from-blue-50 to-indigo-50 p-3 rounded-lg border border-blue-200">
            <p className="text-xs text-gray-600 mb-1 font-medium">{t('common.subtotal')}</p>
              <p className="text-lg font-bold text-blue-600 mb-1.5">
                {formatTHB(subtotalAmount, locale)}
              </p>
            {discountInfo.amount > 0 && (
              <div className="bg-white bg-opacity-60 p-2 rounded mb-1.5">
                <p className="text-sm text-gray-600">{t('sales.discountApplied')}</p>
                <p className="text-base font-semibold text-green-600">-{formatTHB(discountInfo.amount, locale)}</p>
              </div>
            )}
            <div className="border-t border-blue-200 pt-1.5 mt-1.5">
              <p className="text-xs text-gray-600 mb-1">{t('discount.finalTotal')}</p>
              <p className="text-2xl font-bold text-blue-700">
                {formatTHB(finalAmount, locale)}
              </p>
            </div>
          </div>

          {/* Action Buttons */}
          <button
            onClick={handleCompleteSale}
            disabled={cart.length === 0 || loading}
            className="w-full bg-gradient-to-r from-green-600 to-green-700 hover:from-green-700 hover:to-green-800 text-white py-3 rounded-lg font-bold transition disabled:opacity-50 disabled:cursor-not-allowed shadow-md hover:shadow-lg"
          >
            {loading ? (
              <span className="flex items-center justify-center gap-2">
                <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                {t('sales.processing')}
              </span>
            ) : (
              t('sales.complete')
            )}
          </button>

          <button
            onClick={() => setCart([])}
            disabled={cart.length === 0}
            className="w-full bg-red-50 hover:bg-red-100 text-red-700 py-2 rounded-lg transition disabled:opacity-50 font-semibold text-sm"
          >
            {t('sales.clearCart')}
          </button>
        </div>
      </aside>

      {/* Receipt Modal */}
      {showReceipt && receipt && (
        <ReceiptPrinter 
          receipt={receipt} 
          onClose={() => {
            setShowReceipt(false);
            setCart([]);
            setDiscountInfo({ amount: 0, couponId: null });
          }}
        />
      )}
    </div>
  );
};

export default Sales;



