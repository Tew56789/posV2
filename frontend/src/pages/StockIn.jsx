import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { supplierAPI, productAPI, purchaseAPI } from '../services/api';
import { FiArrowLeft, FiPlus, FiX, FiCheckCircle, FiAlertCircle } from 'react-icons/fi';
import LanguageSwitcher from '../components/LanguageSwitcher';
import { formatTHB, THB_SYMBOL } from '../utils/currency';
import { getApiErrorMessage } from '../utils/errors';

const StockIn = () => {
  const [suppliers, setSuppliers] = useState([]);
  const [products, setProducts] = useState([]);
  const [selectedSupplier, setSelectedSupplier] = useState('');
  const [selectedProduct, setSelectedProduct] = useState('');
  const [quantity, setQuantity] = useState('');
  const [costPrice, setCostPrice] = useState('');
  const [purchaseItems, setPurchaseItems] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [showConfirm, setShowConfirm] = useState(false);
  const navigate = useNavigate();
  const { t, i18n } = useTranslation();
  const locale = i18n.language === 'th' ? 'th-TH' : 'en-US';

  const fetchData = useCallback(async () => {
    try {
      const [suppliersRes, productsRes] = await Promise.all([
        supplierAPI.getAll(),
        productAPI.getAll(),
      ]);
      setSuppliers(suppliersRes.data.data);
      setProducts(productsRes.data.data);
    } catch (err) {
      setError(t('stockIn.failedLoadData'));
    }
  }, [t]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const handleAddItem = () => {
    if (!selectedProduct || !quantity || !costPrice) {
      setError(t('common.fillAllFields'));
      setTimeout(() => setError(''), 4000);
      return;
    }

    if (parseInt(quantity) <= 0 || parseFloat(costPrice) <= 0) {
      setError(t('stockIn.quantityCostPositive'));
      setTimeout(() => setError(''), 4000);
      return;
    }

    const product = products.find((p) => p._id === selectedProduct);
    if (!product) return;

    const existingItem = purchaseItems.find((item) => item.product_id === selectedProduct);
    if (existingItem) {
      setPurchaseItems(
        purchaseItems.map((item) =>
          item.product_id === selectedProduct
            ? {
                ...item,
                quantity: item.quantity + parseInt(quantity),
              }
            : item
        )
      );
    } else {
      setPurchaseItems([
        ...purchaseItems,
        {
          product_id: selectedProduct,
          product_name: product.product_name,
          quantity: parseInt(quantity),
          cost_price: parseFloat(costPrice),
        },
      ]);
    }

    setSelectedProduct('');
    setQuantity('');
    setCostPrice('');
    setSuccess(t('stockIn.itemAdded'));
    setTimeout(() => setSuccess(''), 3000);
    setError('');
  };

  const handleRemoveItem = (productId) => {
    setPurchaseItems(purchaseItems.filter((item) => item.product_id !== productId));
  };

  // inline item updates not used currently

  const calculateTotal = () => {
    return purchaseItems
      .reduce((sum, item) => sum + item.quantity * item.cost_price, 0)
      .toFixed(2);
  };

  const handleCompletePurchase = async () => {
    if (!selectedSupplier || purchaseItems.length === 0) {
      setError(t('stockIn.selectSupplierAndItems'));
      return;
    }

    setLoading(true);
    try {
      await purchaseAPI.create({
        supplier_id: selectedSupplier,
        items: purchaseItems,
      });

      setSuccess(t('stockIn.completedSuccess'));
      setTimeout(() => {
        setSelectedSupplier('');
        setPurchaseItems([]);
        setSuccess('');
        navigate('/dashboard');
      }, 2000);
    } catch (err) {
      setError(getApiErrorMessage(err, t('stockIn.failedCompletePurchase'), i18n.language));
      setTimeout(() => setError(''), 4000);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 to-gray-100">
      <header className="bg-gradient-to-r from-green-600 to-green-700 text-white p-4 flex items-center justify-between shadow-lg">
        <div className="flex items-center gap-4">
          <button
            onClick={() => navigate('/dashboard')}
            className="hover:bg-green-700 p-2 rounded-lg transition"
          >
            <FiArrowLeft size={24} />
          </button>
          <div>
            <h1 className="text-2xl font-bold">{t('stockIn.title')}</h1>
            <p className="text-sm text-green-100">{t('stockIn.addStockFromSuppliers')}</p>
          </div>
        </div>
        <LanguageSwitcher />
      </header>

      <div className="p-6 max-w-6xl mx-auto">
        {/* Alert Messages */}
        {error && (
          <div className="mb-4 bg-red-50 border border-red-200 rounded-lg p-4 flex items-center gap-3 text-red-800">
            <FiAlertCircle className="flex-shrink-0" size={20} />
            <p>{error}</p>
          </div>
        )}
        {success && (
          <div className="mb-4 bg-green-50 border border-green-200 rounded-lg p-4 flex items-center gap-3 text-green-800">
            <FiCheckCircle className="flex-shrink-0" size={20} />
            <p>{success}</p>
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Left Side - Form */}
          <div className="lg:col-span-2">
            <div className="bg-white rounded-xl shadow-lg p-6 space-y-6">
              {/* Supplier Selection */}
              <div>
                <label className="block text-sm font-bold text-gray-700 mb-2">
                  {t('stockIn.selectSupplier')} <span className="text-red-500">*</span>
                </label>
                <select
                  value={selectedSupplier}
                  onChange={(e) => setSelectedSupplier(e.target.value)}
                  className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent transition text-gray-900 font-medium"
                >
                  <option value="">{t('stockIn.chooseSupplier')}</option>
                  {suppliers.map((supplier) => (
                    <option key={supplier._id} value={supplier._id}>
                      {supplier.supplier_name} - {supplier.phone}
                    </option>
                  ))}
                </select>
                {selectedSupplier && (
                  <div className="mt-2 p-3 bg-green-50 rounded-lg border border-green-200">
                    <p className="text-sm text-gray-600">
                      {t('stockIn.selectedSupplier')}: <span className="font-semibold text-green-700">
                        {suppliers.find((s) => s._id === selectedSupplier)?.supplier_name}
                      </span>
                    </p>
                  </div>
                )}
              </div>

              {/* Add Items Section */}
              <div className="bg-gradient-to-br from-green-50 to-emerald-50 p-6 rounded-lg border-2 border-green-200">
                <h3 className="text-lg font-bold text-gray-800 mb-4 flex items-center gap-2">
                  <FiPlus className="text-green-600" /> {t('stockIn.addStockItems')}
                </h3>

                <div className="space-y-4">
                  {/* Product Selection */}
                  <div>
                    <label className="block text-sm font-bold text-gray-700 mb-2">
                      {t('products.productName')} <span className="text-red-500">*</span>
                    </label>
                    <select
                      value={selectedProduct}
                      onChange={(e) => setSelectedProduct(e.target.value)}
                      className="w-full px-4 py-2 border-2 border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                    >
                      <option value="">{t('stockIn.selectProduct')}</option>
                      {products.map((product) => (
                        <option key={product._id} value={product._id}>
                          {product.product_name} ({t('stockIn.current')}: {product.stock_quantity}, {t('products.costPrice')}: {formatTHB(product.cost_price, locale)})
                        </option>
                      ))}
                    </select>
                  </div>

                  {/* Quantity and Price */}
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-bold text-gray-700 mb-2">
                        {t('stockIn.quantity')} <span className="text-red-500">*</span>
                      </label>
                      <div className="flex gap-2">
                        <input
                          type="number"
                          value={quantity}
                          onChange={(e) => setQuantity(e.target.value)}
                          placeholder={t('stockIn.quantityPlaceholder')}
                          min="1"
                          className="flex-1 px-4 py-2 border-2 border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500"
                        />
                        <span className="px-4 py-2 bg-gray-100 rounded-lg font-semibold text-gray-700">{t('products.unitPcs')}</span>
                      </div>
                    </div>
                    <div>
                      <label className="block text-sm font-bold text-gray-700 mb-2">
                        {t('stockIn.costPrice')} <span className="text-red-500">*</span>
                      </label>
                      <div className="flex gap-2">
                        <span className="px-3 py-2 bg-gray-100 rounded-lg font-semibold text-gray-700">{THB_SYMBOL}</span>
                        <input
                          type="number"
                          value={costPrice}
                          onChange={(e) => setCostPrice(e.target.value)}
                          placeholder={t('stockIn.costPricePlaceholder')}
                          step="0.01"
                          min="0"
                          className="flex-1 px-4 py-2 border-2 border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500"
                        />
                      </div>
                    </div>
                  </div>

                  {/* Calculated Subtotal */}
                  {quantity && costPrice && (
                    <div className="bg-white p-3 rounded-lg border border-green-200 flex justify-between items-center">
                      <span className="text-sm text-gray-600">{t('stockIn.subtotalForItem')}:</span>
                      <span className="text-lg font-bold text-green-600">{formatTHB(parseInt(quantity) * parseFloat(costPrice), locale)}</span>
                    </div>
                  )}

                  {/* Add Button */}
                  <button
                    onClick={handleAddItem}
                    className="w-full bg-gradient-to-r from-green-600 to-green-700 hover:from-green-700 hover:to-green-800 text-white py-3 rounded-lg font-bold flex items-center justify-center gap-2 transition shadow-md hover:shadow-lg"
                  >
                    <FiPlus size={20} /> {t('stockIn.addItemToOrder')}
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* Right Side - Summary */}
          <div>
            {/* Summary Card */}
            <div className="bg-white rounded-xl shadow-lg p-6 space-y-6 sticky top-6">
              <div>
                <h3 className="text-lg font-bold text-gray-800 mb-4">{t('stockIn.orderSummary')}</h3>

                {/* Items List */}
                <div className="max-h-64 overflow-y-auto space-y-3 mb-4">
                  {purchaseItems.length === 0 ? (
                    <p className="text-center text-gray-500 py-6">{t('stockIn.noItemsYet')}</p>
                  ) : (
                    purchaseItems.map((item) => (
                      <div key={item.product_id} className="bg-gray-50 p-3 rounded-lg hover:bg-gray-100 transition">
                        <div className="flex justify-between items-start mb-2">
                          <div className="flex-1">
                            <p className="font-semibold text-sm text-gray-900">{item.product_name}</p>
                            <p className="text-xs text-gray-600">{item.quantity} x {formatTHB(item.cost_price, locale)}</p>
                          </div>
                          <button
                            onClick={() => handleRemoveItem(item.product_id)}
                            className="text-red-600 hover:text-red-700 hover:bg-red-50 p-1 rounded transition ml-2"
                          >
                            <FiX size={16} />
                          </button>
                        </div>
                        <div className="flex justify-between items-center text-sm font-bold text-green-600 border-t border-gray-200 pt-2">
                          {t('common.subtotal')}: {formatTHB(item.quantity * item.cost_price, locale)}
                        </div>
                      </div>
                    ))
                  )}
                </div>

                {/* Statistics */}
                <div className="bg-gradient-to-br from-green-50 to-emerald-50 p-4 rounded-lg border-2 border-green-200 space-y-2">
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-600">{t('stockIn.totalItems')}:</span>
                    <span className="font-bold text-gray-900">{purchaseItems.reduce((sum, item) => sum + item.quantity, 0)}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-600">{t('sales.lineItems')}:</span>
                    <span className="font-bold text-gray-900">{purchaseItems.length}</span>
                  </div>
                  <div className="border-t border-green-200 pt-2 mt-2">
                    <div className="flex justify-between">
                      <span className="text-lg font-bold text-gray-700">{t('stockIn.totalCost')}:</span>
                      <span className="text-2xl font-bold text-green-600">{formatTHB(calculateTotal(), locale)}</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Action Buttons */}
              <button
                onClick={() => setShowConfirm(true)}
                disabled={!selectedSupplier || purchaseItems.length === 0 || loading}
                className="w-full bg-gradient-to-r from-green-600 to-green-700 hover:from-green-700 hover:to-green-800 text-white py-3 rounded-lg font-bold transition disabled:opacity-50 disabled:cursor-not-allowed shadow-md hover:shadow-lg"
              >
                {loading ? t('stockIn.processing') : t('stockIn.completePurchase')}
              </button>

              {showConfirm && (
                <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
                  <div className="bg-white rounded-lg shadow-2xl max-w-md w-full p-6">
                    <h3 className="text-lg font-bold text-gray-900 mb-4">{t('stockIn.confirmPurchase')}</h3>
                    <div className="bg-gray-50 p-4 rounded-lg mb-4 space-y-2">
                      <p className="text-sm"><span className="text-gray-600">{t('stockIn.supplier')}:</span> <span className="font-semibold">{suppliers.find(s => s._id === selectedSupplier)?.supplier_name}</span></p>
                      <p className="text-sm"><span className="text-gray-600">{t('stockIn.totalItems')}:</span> <span className="font-semibold">{purchaseItems.length}</span></p>
                      <p className="text-sm"><span className="text-gray-600">{t('stockIn.totalCost')}:</span> <span className="font-bold text-green-600">{formatTHB(calculateTotal(), locale)}</span></p>
                    </div>
                    <div className="flex gap-3">
                      <button
                        onClick={() => setShowConfirm(false)}
                        className="flex-1 bg-gray-300 hover:bg-gray-400 text-gray-800 py-2 rounded-lg font-medium transition"
                      >
                        {t('common.cancel')}
                      </button>
                      <button
                        onClick={() => {
                          setShowConfirm(false);
                          handleCompletePurchase();
                        }}
                        className="flex-1 bg-green-600 hover:bg-green-700 text-white py-2 rounded-lg font-bold transition"
                      >
                        {t('stockIn.confirm')}
                      </button>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default StockIn;

