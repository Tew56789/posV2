import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { FiGift, FiTrendingUp } from 'react-icons/fi';
import { discountAPI } from '../services/api';
import { formatTHB } from '../utils/currency';

const DiscountPanel = ({ cartTotal, onDiscountApply }) => {
  const { t, i18n } = useTranslation();
  const locale = i18n.language === 'th' ? 'th-TH' : 'en-US';
  const [couponCode, setCouponCode] = useState('');
  const [discountApplied, setDiscountApplied] = useState(null);
  const [discountAmount, setDiscountAmount] = useState(0);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleApplyCoupon = async () => {
    if (!couponCode.trim()) {
      setError(t('discount.enterCouponCode'));
      return;
    }

    setLoading(true);
    setError('');

    try {
      const numericCartTotal = Number(cartTotal) || 0;
      const response = await discountAPI.validateCoupon({
        coupon_code: couponCode,
        cart_total: numericCartTotal,
      });
      const data = response.data;

      if (data.success) {
        setDiscountApplied(data.data);
        setDiscountAmount(data.data.discount_amount);
        setCouponCode('');

        if (onDiscountApply) {
          onDiscountApply({
            amount: data.data.discount_amount,
            couponId: data.data.coupon_id,
            finalTotal: data.data.final_total,
          });
        }
      } else {
        setError(data.error || t('discount.invalidCouponCode'));
      }
    } catch (error) {
      console.error('Error:', error);
      setError(t('discount.errorValidatingCoupon'));
    } finally {
      setLoading(false);
    }
  };

  const handleRemoveDiscount = () => {
    setDiscountApplied(null);
    setDiscountAmount(0);
    setCouponCode('');
    if (onDiscountApply) {
      onDiscountApply({
        amount: 0,
        couponId: null,
        finalTotal: Number(cartTotal) || 0,
      });
    }
  };

  return (
    <div className="bg-gradient-to-r from-blue-50 to-purple-50 rounded-lg p-4 border border-blue-200">
      <div className="flex items-center gap-2 mb-3">
        <FiGift className="text-purple-600 text-lg" />
        <h3 className="text-base font-bold text-gray-800">{t('discount.title')}</h3>
      </div>

      {!discountApplied ? (
        <div className="space-y-2">
          <div className="flex gap-2">
            <input
              type="text"
              placeholder={t('discount.couponPlaceholder')}
              value={couponCode}
              onChange={(e) => setCouponCode(e.target.value.toUpperCase())}
              onKeyPress={(e) => e.key === 'Enter' && handleApplyCoupon()}
              className="flex-1 px-3 py-2 text-sm border border-blue-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
            <button
              onClick={handleApplyCoupon}
              disabled={loading}
              className="bg-blue-500 hover:bg-blue-600 disabled:bg-gray-400 text-white px-4 py-2 rounded-lg transition font-bold text-sm"
            >
              {loading ? t('common.loading') : t('discount.apply')}
            </button>
          </div>

          {error && <div className="text-red-600 text-sm font-bold bg-red-50 p-2 rounded">{error}</div>}
        </div>
      ) : (
        <div className="bg-white rounded-lg p-3 space-y-2">
          <div className="flex items-center gap-2">
            <FiTrendingUp className="text-green-600" />
            <span className="text-green-700 font-bold">{t('discount.applied')}</span>
          </div>

          <div className="grid grid-cols-2 gap-3 text-sm">
            <div>
              <p className="text-gray-600">{t('discount.discountAmount')}</p>
              <p className="text-base font-bold text-red-600">-{formatTHB(discountAmount, locale)}</p>
            </div>
            <div>
              <p className="text-gray-600">{t('discount.finalTotal')}</p>
              <p className="text-base font-bold text-green-600">
                {formatTHB((Number(cartTotal) || 0) - discountAmount, locale)}
              </p>
            </div>
          </div>

          <button
            onClick={handleRemoveDiscount}
            className="w-full bg-red-500 hover:bg-red-600 text-white py-2 rounded-lg transition font-bold text-sm"
          >
            {t('discount.remove')}
          </button>
        </div>
      )}
    </div>
  );
};

export default DiscountPanel;


