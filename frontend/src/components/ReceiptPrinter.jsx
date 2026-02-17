import React, { useRef } from 'react';
import { useTranslation } from 'react-i18next';
import { FiPrinter, FiDownload, FiX } from 'react-icons/fi';
import jsPDF from 'jspdf';
import { formatTHB } from '../utils/currency';

const ReceiptPrinter = ({ receipt, onClose }) => {
  const { t, i18n } = useTranslation();
  const locale = i18n.language === 'th' ? 'th-TH' : 'en-US';
  const printContentRef = useRef();
  const formatAmount = (value) => formatTHB(value, locale);

  const handlePrint = () => {
    const printWindow = window.open('', '', 'height=600,width=800');
    printWindow.document.write(`
      <html>
        <head>
          <title>${t('receipt.print')}</title>
          <style>
            body { font-family: Arial, sans-serif; margin: 20px; }
            .receipt { width: 80mm; margin: 0 auto; }
            .header { text-align: center; margin-bottom: 15px; border-bottom: 1px solid #000; padding-bottom: 10px; }
            .store-name { font-size: 16px; font-weight: bold; }
            .receipt-number { font-size: 12px; color: #666; }
            .items { margin: 15px 0; }
            .item { display: flex; justify-content: space-between; font-size: 11px; padding: 5px 0; }
            .divider { border-top: 1px dashed #000; margin: 10px 0; }
            .total { font-size: 14px; font-weight: bold; text-align: right; margin: 10px 0; }
            .footer { text-align: center; font-size: 10px; margin-top: 10px; }
          </style>
        </head>
        <body>
          <div class="receipt">
            <div class="header">
              <div class="store-name">${t('dashboard.pos')}</div>
              <div class="receipt-number">${t('receipt.receiptNo')} ${receipt.receipt_number}</div>
              <div class="receipt-number">${new Date(receipt.created_at).toLocaleString()}</div>
            </div>

            <div class="items">
              <div style="display: flex; justify-content: space-between; font-size: 11px; font-weight: bold; padding-bottom: 5px;">
                <span>${t('receipt.item')}</span>
                <span>${t('receipt.quantity')}</span>
                <span>${t('receipt.price')}</span>
              </div>
              ${(receipt.items || []).map((item) => `
                <div class="item">
                  <span>${item.product_name}</span>
                  <span>${item.quantity}</span>
                  <span>${formatAmount(item.subtotal)}</span>
                </div>
              `).join('')}
            </div>

            <div class="divider"></div>

            <div class="item">
              <span>${t('receipt.subtotal')}</span>
              <span>${formatAmount(receipt.total_amount)}</span>
            </div>

            ${Number(receipt.discount_amount || 0) > 0 ? `
              <div class="item">
                <span>${t('receipt.discount')}</span>
                <span>-${formatAmount(receipt.discount_amount)}</span>
              </div>
            ` : ''}

            <div class="total">
              ${t('receipt.total')}: ${formatAmount(receipt.final_amount)}
            </div>

            <div class="item">
              <span>${t('receipt.paymentMethod')}</span>
              <span>${String(receipt.payment_method || '').toUpperCase()}</span>
            </div>

            <div class="item">
              <span>${t('receipt.paid')}</span>
              <span>${formatAmount(receipt.amount_paid)}</span>
            </div>

            ${Number(receipt.change_amount || 0) > 0 ? `
              <div class="item">
                <span>${t('receipt.change')}</span>
                <span>${formatAmount(receipt.change_amount)}</span>
              </div>
            ` : ''}

            <div class="footer">
              <p>${t('receipt.thankYou')}</p>
              <p>${t('receipt.printCount')} #${receipt.print_count}</p>
            </div>
          </div>
        </body>
      </html>
    `);
    printWindow.document.close();
    printWindow.print();
  };

  const handleDownloadPDF = () => {
    const pdf = new jsPDF({
      unit: 'mm',
      format: 'a4',
    });

    let y = 15;
    const lineHeight = 6;
    const pageWidth = 210;
    const margin = 15;
    const amountX = pageWidth - margin;

    const writeLine = (label, value = '') => {
      pdf.text(label, margin, y);
      if (value !== '') {
        pdf.text(String(value), amountX, y, { align: 'right' });
      }
      y += lineHeight;
    };

    const hr = () => {
      pdf.line(margin, y - 2, amountX, y - 2);
    };

    pdf.setFont('helvetica', 'bold');
    pdf.setFontSize(16);
    pdf.text(t('receipt.title'), pageWidth / 2, y, { align: 'center' });
    y += 8;

    pdf.setFont('helvetica', 'normal');
    pdf.setFontSize(11);
    writeLine(t('receipt.receiptNo'), receipt.receipt_number || '-');
    writeLine(t('receipt.date'), receipt.created_at ? new Date(receipt.created_at).toLocaleString() : new Date().toLocaleString());
    hr();
    y += 3;

    pdf.setFont('helvetica', 'bold');
    writeLine(t('receipt.item'));
    pdf.setFont('helvetica', 'normal');

    (receipt.items || []).forEach((item, index) => {
      const itemName = item?.product_name || `${t('receipt.item')} ${index + 1}`;
      const qty = Number(item?.quantity || 0);
      const line = `${index + 1}. ${itemName} x${qty}`;
      pdf.text(line, margin, y);
      pdf.text(formatAmount(item?.subtotal || 0), amountX, y, { align: 'right' });
      y += lineHeight;

      if (y > 275) {
        pdf.addPage();
        y = 20;
      }
    });

    hr();
    y += 3;
    writeLine(t('receipt.subtotal'), formatAmount(receipt.total_amount));
    if (Number(receipt.discount_amount || 0) > 0) {
      writeLine(t('receipt.discount'), `- ${formatAmount(receipt.discount_amount)}`);
    }

    pdf.setFont('helvetica', 'bold');
    writeLine(t('receipt.total'), formatAmount(receipt.final_amount));
    pdf.setFont('helvetica', 'normal');
    writeLine(t('receipt.paymentMethod'), String(receipt.payment_method || '').toUpperCase());
    writeLine(t('receipt.paid'), formatAmount(receipt.amount_paid));
    if (Number(receipt.change_amount || 0) > 0) {
      writeLine(t('receipt.change'), formatAmount(receipt.change_amount));
    }

    y += 4;
    hr();
    y += 6;
    pdf.text(t('receipt.thankYou'), pageWidth / 2, y, { align: 'center' });

    const safeReceiptNo = (receipt.receipt_number || `receipt-${Date.now()}`).replace(/[^\w-]/g, '_');
    pdf.save(`${safeReceiptNo}.pdf`);
  };

  if (!receipt) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg shadow-xl max-w-2xl w-full max-h-96 overflow-y-auto">
        <div className="flex justify-between items-center p-6 border-b sticky top-0 bg-gray-50">
          <h2 className="text-2xl font-bold text-gray-800">{t('receipt.title')}</h2>
          <button
            onClick={onClose}
            className="text-gray-500 hover:text-gray-700 text-2xl"
          >
            <FiX />
          </button>
        </div>

        <div ref={printContentRef} className="p-8">
          <div className="text-center mb-6 pb-6 border-b-2 border-dashed">
            <h3 className="text-xl font-bold">{t('dashboard.pos')}</h3>
            <p className="text-gray-600 text-sm">{t('receipt.storeInfo')}</p>
          </div>

          <div className="grid grid-cols-2 gap-4 mb-6 text-sm">
            <div>
              <p className="text-gray-600">{t('receipt.receiptNo')}</p>
              <p className="font-bold">{receipt.receipt_number}</p>
            </div>
            <div>
              <p className="text-gray-600">{t('receipt.date')}</p>
              <p className="font-bold">{new Date(receipt.created_at).toLocaleDateString()}</p>
            </div>
          </div>

          <div className="mb-6 pb-6 border-b-2 border-dashed">
            <table className="w-full text-sm">
              <thead>
                <tr className="font-bold">
                  <th className="text-left">{t('receipt.item')}</th>
                  <th className="text-right">{t('receipt.quantity')}</th>
                  <th className="text-right">{t('receipt.price')}</th>
                </tr>
              </thead>
              <tbody>
                {(receipt.items || []).map((item, index) => (
                  <tr key={index}>
                    <td>{item.product_name}</td>
                    <td className="text-right">{item.quantity}</td>
                    <td className="text-right">{formatAmount(item.subtotal)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="space-y-2 mb-6 text-sm">
            <div className="flex justify-between">
              <span>{t('receipt.subtotal')}</span>
              <span className="font-bold">{formatAmount(receipt.total_amount)}</span>
            </div>
            {Number(receipt.discount_amount || 0) > 0 && (
              <div className="flex justify-between text-red-600">
                <span>{t('receipt.discount')}</span>
                <span className="font-bold">-{formatAmount(receipt.discount_amount)}</span>
              </div>
            )}
            <div className="flex justify-between text-lg font-bold pt-2 border-t">
              <span>{t('receipt.total')}</span>
              <span>{formatAmount(receipt.final_amount)}</span>
            </div>
          </div>

          <div className="bg-blue-50 p-4 rounded-lg text-sm space-y-2 mb-6">
            <div className="flex justify-between">
              <span className="text-gray-600">{t('receipt.paymentMethod')}</span>
              <span className="font-bold">{String(receipt.payment_method || '').toUpperCase()}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-600">{t('receipt.paid')}</span>
              <span className="font-bold">{formatAmount(receipt.amount_paid)}</span>
            </div>
            {Number(receipt.change_amount || 0) > 0 && (
              <div className="flex justify-between text-green-600">
                <span className="font-bold">{t('receipt.change')}</span>
                <span className="font-bold">{formatAmount(receipt.change_amount)}</span>
              </div>
            )}
          </div>

          <div className="text-center text-gray-600 text-sm pb-6 border-b-2 border-dashed">
            <p>{t('receipt.thankYou')}</p>
          </div>

          <p className="text-center text-xs text-gray-500 mt-4">{t('receipt.printCount')} #{receipt.print_count}</p>
        </div>

        <div className="flex gap-4 p-6 border-t bg-gray-50">
          <button
            onClick={handlePrint}
            className="flex-1 flex items-center justify-center gap-2 bg-blue-500 hover:bg-blue-600 text-white py-3 rounded-lg transition font-bold"
          >
            <FiPrinter /> {t('receipt.print')}
          </button>
          <button
            onClick={handleDownloadPDF}
            className="flex-1 flex items-center justify-center gap-2 bg-green-500 hover:bg-green-600 text-white py-3 rounded-lg transition font-bold"
          >
            <FiDownload /> PDF
          </button>
          <button
            onClick={onClose}
            className="flex-1 bg-gray-500 hover:bg-gray-600 text-white py-3 rounded-lg transition font-bold"
          >
            {t('common.close')}
          </button>
        </div>
      </div>
    </div>
  );
};

export default ReceiptPrinter;

