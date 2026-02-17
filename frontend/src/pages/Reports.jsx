import React, { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { reportAPI } from '../services/api';
import { FiArrowLeft, FiDownload, FiFileText, FiTrendingUp, FiPieChart, FiRefreshCw, FiBarChart2, FiAlertTriangle } from 'react-icons/fi';
import LanguageSwitcher from '../components/LanguageSwitcher';
import {
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from 'recharts';
import jsPDF from 'jspdf';
import Papa from 'papaparse';
import html2canvas from 'html2canvas';

const Reports = () => {
  const [dailyReport, setDailyReport] = useState(null);
  const [monthlyReport, setMonthlyReport] = useState(null);
  const [profitReport, setProfitReport] = useState(null);
  const [inventoryReport, setInventoryReport] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [selectedMonth, setSelectedMonth] = useState(new Date().getMonth() + 1);
  const [selectedYear, setSelectedYear] = useState(new Date().getFullYear());

  const navigate = useNavigate();
  const { t, i18n } = useTranslation();

  const toNumber = (value) => Number(value || 0);
  const thbSymbol = '\u0E3F';
  const formatCurrency = (value) => `${thbSymbol}${toNumber(value).toFixed(2)}`;
  const formatCount = (value) => toNumber(value).toLocaleString();
  const formatCurrencyExport = (value) => `${thbSymbol}${toNumber(value).toFixed(2)}`;
  const exportLabels = {
    title: t('reports.title'),
    generatedAt: t('reports.generatedAt'),
    dailySales: t('reports.dailySales'),
    monthlySales: t('reports.monthlySales'),
    profitSummary: t('reports.profitSummary'),
    inventory: t('reports.inventory'),
    date: t('receipt.date'),
    month: t('reports.month'),
    period: t('reports.period'),
    transactions: t('reports.transactions'),
    revenue: t('reports.revenue'),
    items: t('reports.items'),
    totalProducts: t('reports.totalProducts'),
    inventoryValue: t('reports.inventoryValue'),
    lowStockCount: t('reports.lowStockCount'),
    cost: t('reports.cost'),
    netProfit: t('reports.netProfit'),
    margin: t('reports.margin'),
  };

  const fetchReports = async () => {
    setLoading(true);
    setError('');
    try {
      const [daily, monthly, profit, inventory] = await Promise.all([
        reportAPI.getDailySales(),
        reportAPI.getMonthlySales({ month: selectedMonth, year: selectedYear }),
        reportAPI.getProfitSummary(),
        reportAPI.getInventory(),
      ]);

      setDailyReport(daily.data.data || null);
      setMonthlyReport(monthly.data.data || null);
      setProfitReport(profit.data.data || null);
      setInventoryReport(inventory.data.data || null);
    } catch (err) {
      setError(err.response?.data?.message || t('reports.failedLoadReports'));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchReports();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedMonth, selectedYear]);

  const revenueChartData = useMemo(
    () => [
      {
        label: t('reports.today'),
        revenue: toNumber(dailyReport?.totalAmount),
        transactions: toNumber(dailyReport?.totalSales),
      },
      {
        label: t('reports.selectedMonth'),
        revenue: toNumber(monthlyReport?.totalAmount),
        transactions: toNumber(monthlyReport?.totalSales),
      },
    ],
    [dailyReport, monthlyReport, t, i18n.language]
  );

  const profitChartData = useMemo(() => {
    const revenue = toNumber(profitReport?.totalRevenue);
    const cost = toNumber(profitReport?.totalCost);
    const profit = Math.max(toNumber(profitReport?.profit), 0);

    if (revenue <= 0 && cost <= 0) {
      return [{ name: t('reports.noData'), value: 1, color: '#CBD5E1' }];
    }

    return [
      { name: t('reports.profit'), value: profit, color: '#34D399' },
      { name: t('reports.cost'), value: Math.max(cost, 0), color: '#93C5FD' },
    ];
  }, [profitReport, t, i18n.language]);

  const handleExportCSV = () => {
    const rows = [
      { section: exportLabels.generatedAt, key: 'datetime', value: new Date().toISOString() },
      { section: exportLabels.dailySales, key: exportLabels.date, value: dailyReport?.date || '-' },
      { section: exportLabels.dailySales, key: exportLabels.transactions, value: toNumber(dailyReport?.totalSales) },
      { section: exportLabels.dailySales, key: exportLabels.revenue, value: toNumber(dailyReport?.totalAmount) },
      { section: exportLabels.dailySales, key: exportLabels.items, value: toNumber(dailyReport?.totalItems) },
      { section: exportLabels.monthlySales, key: exportLabels.month, value: `${selectedYear}-${String(selectedMonth).padStart(2, '0')}` },
      { section: exportLabels.monthlySales, key: exportLabels.transactions, value: toNumber(monthlyReport?.totalSales) },
      { section: exportLabels.monthlySales, key: exportLabels.revenue, value: toNumber(monthlyReport?.totalAmount) },
      { section: exportLabels.monthlySales, key: exportLabels.items, value: toNumber(monthlyReport?.totalItems) },
      { section: exportLabels.profitSummary, key: exportLabels.revenue, value: toNumber(profitReport?.totalRevenue) },
      { section: exportLabels.profitSummary, key: exportLabels.cost, value: toNumber(profitReport?.totalCost) },
      { section: exportLabels.profitSummary, key: exportLabels.netProfit, value: toNumber(profitReport?.profit) },
      { section: exportLabels.profitSummary, key: exportLabels.margin, value: profitReport?.profitMargin || '0%' },
      { section: exportLabels.inventory, key: exportLabels.totalProducts, value: toNumber(inventoryReport?.totalProducts) },
      { section: exportLabels.inventory, key: exportLabels.inventoryValue, value: toNumber(inventoryReport?.totalValue) },
      { section: exportLabels.inventory, key: exportLabels.lowStockCount, value: toNumber(inventoryReport?.lowStockProducts?.length) },
    ];

    const csv = Papa.unparse(rows, { newline: '\r\n' });
    const bom = '\uFEFF';
    const blob = new Blob([bom, csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `POS_Report_${new Date().toISOString().split('T')[0]}`.concat('.csv');
    link.click();
    URL.revokeObjectURL(url);
  };

  const handleExportPDF = async () => {
    const container = document.createElement('div');
    container.style.position = 'fixed';
    container.style.left = '-10000px';
    container.style.top = '0';
    container.style.width = '794px';
    container.style.background = '#ffffff';
    container.style.color = '#0f172a';
    container.style.fontFamily = 'Tahoma, Arial, sans-serif';
    container.style.padding = '24px';
    container.innerHTML = `
      <h1 style="margin:0 0 12px;font-size:24px;">${exportLabels.title}</h1>
      <p style="margin:0 0 16px;color:#475569;">${exportLabels.generatedAt}: ${new Date().toLocaleString(i18n.language === 'th' ? 'th-TH' : 'en-US')}</p>
      <h2 style="margin:18px 0 8px;font-size:18px;">${exportLabels.dailySales}</h2>
      <table style="width:100%;border-collapse:collapse;font-size:14px;">
        <tr><td style="padding:6px;border:1px solid #e2e8f0;">${exportLabels.date}</td><td style="padding:6px;border:1px solid #e2e8f0;">${dailyReport?.date || "-"}</td></tr>
        <tr><td style="padding:6px;border:1px solid #e2e8f0;">${exportLabels.transactions}</td><td style="padding:6px;border:1px solid #e2e8f0;">${formatCount(dailyReport?.totalSales)}</td></tr>
        <tr><td style="padding:6px;border:1px solid #e2e8f0;">${exportLabels.revenue}</td><td style="padding:6px;border:1px solid #e2e8f0;">${formatCurrencyExport(dailyReport?.totalAmount)}</td></tr>
        <tr><td style="padding:6px;border:1px solid #e2e8f0;">${exportLabels.items}</td><td style="padding:6px;border:1px solid #e2e8f0;">${formatCount(dailyReport?.totalItems)}</td></tr>
      </table>
      <h2 style="margin:18px 0 8px;font-size:18px;">${exportLabels.monthlySales}</h2>
      <table style="width:100%;border-collapse:collapse;font-size:14px;">
        <tr><td style="padding:6px;border:1px solid #e2e8f0;">${exportLabels.period}</td><td style="padding:6px;border:1px solid #e2e8f0;">${selectedYear}-${String(selectedMonth).padStart(2, '0')}</td></tr>
        <tr><td style="padding:6px;border:1px solid #e2e8f0;">${exportLabels.transactions}</td><td style="padding:6px;border:1px solid #e2e8f0;">${formatCount(monthlyReport?.totalSales)}</td></tr>
        <tr><td style="padding:6px;border:1px solid #e2e8f0;">${exportLabels.revenue}</td><td style="padding:6px;border:1px solid #e2e8f0;">${formatCurrencyExport(monthlyReport?.totalAmount)}</td></tr>
        <tr><td style="padding:6px;border:1px solid #e2e8f0;">${exportLabels.items}</td><td style="padding:6px;border:1px solid #e2e8f0;">${formatCount(monthlyReport?.totalItems)}</td></tr>
      </table>
      <h2 style="margin:18px 0 8px;font-size:18px;">${exportLabels.profitSummary}</h2>
      <table style="width:100%;border-collapse:collapse;font-size:14px;">
        <tr><td style="padding:6px;border:1px solid #e2e8f0;">${exportLabels.revenue}</td><td style="padding:6px;border:1px solid #e2e8f0;">${formatCurrencyExport(profitReport?.totalRevenue)}</td></tr>
        <tr><td style="padding:6px;border:1px solid #e2e8f0;">${exportLabels.cost}</td><td style="padding:6px;border:1px solid #e2e8f0;">${formatCurrencyExport(profitReport?.totalCost)}</td></tr>
        <tr><td style="padding:6px;border:1px solid #e2e8f0;">${exportLabels.netProfit}</td><td style="padding:6px;border:1px solid #e2e8f0;">${formatCurrencyExport(profitReport?.profit)}</td></tr>
        <tr><td style="padding:6px;border:1px solid #e2e8f0;">${exportLabels.margin}</td><td style="padding:6px;border:1px solid #e2e8f0;">${profitReport?.profitMargin || "0%"}</td></tr>
      </table>
    `;

    document.body.appendChild(container);

    try {
      const canvas = await html2canvas(container, { scale: 2, backgroundColor: '#ffffff' });
      const imageData = canvas.toDataURL('image/png');
      const pdf = new jsPDF('p', 'mm', 'a4');
      const pageWidth = 210;
      const pageHeight = 297;
      const margin = 10;
      const imgWidth = pageWidth - margin * 2;
      const imgHeight = (canvas.height * imgWidth) / canvas.width;
      let heightLeft = imgHeight;
      let position = margin;

      pdf.addImage(imageData, 'PNG', margin, position, imgWidth, imgHeight);
      heightLeft -= (pageHeight - margin * 2);

      while (heightLeft > 0) {
        position = heightLeft - imgHeight + margin;
        pdf.addPage();
        pdf.addImage(imageData, 'PNG', margin, position, imgWidth, imgHeight);
        heightLeft -= (pageHeight - margin * 2);
      }

      pdf.save(`POS_Report_${new Date().toISOString().split('T')[0]}`.concat('.pdf'));
    } finally {
      document.body.removeChild(container);
    }
  };

  const lowStockList = inventoryReport?.lowStockProducts || [];

  return (
    <div className="min-h-screen bg-gradient-to-br from-orange-50 via-amber-50 to-orange-100">
      <header className="bg-gradient-to-r from-orange-600 to-amber-600 text-white p-5 flex items-center justify-between shadow-lg">
        <div className="flex items-center gap-4">
          <button onClick={() => navigate('/dashboard')} className="hover:bg-white/10 p-2 rounded-lg transition">
            <FiArrowLeft size={24} />
          </button>
          <h1 className="text-2xl font-bold">{t('reports.title')}</h1>
        </div>
        <div className="flex items-center gap-2">
          <button onClick={fetchReports} className="bg-orange-700 hover:bg-orange-800 text-white px-3 py-2 rounded-lg text-sm font-semibold flex items-center gap-2 transition">
            <FiRefreshCw /> {t('common.refresh')}
          </button>
          <button onClick={handleExportPDF} className="bg-amber-700 hover:bg-amber-800 text-white px-3 py-2 rounded-lg text-sm font-semibold flex items-center gap-2 transition">
            <FiFileText /> PDF
          </button>
          <button onClick={handleExportCSV} className="bg-orange-500 hover:bg-orange-600 text-white px-3 py-2 rounded-lg text-sm font-semibold flex items-center gap-2 transition">
            <FiDownload /> CSV
          </button>
          <LanguageSwitcher />
        </div>
      </header>

      <main className="p-6 max-w-7xl mx-auto space-y-6">
        {error && (
          <div className="bg-red-50 border border-red-200 rounded-lg p-4 text-red-700 text-sm font-medium">
            {error}
          </div>
        )}

        <section className="bg-white rounded-xl shadow-sm border border-orange-200 p-4">
          <div className="flex flex-wrap items-center gap-3">
            <div className="text-sm font-semibold text-orange-700">{t('reports.reportingPeriod')}</div>
            <select
              value={selectedMonth}
              onChange={(e) => setSelectedMonth(parseInt(e.target.value, 10))}
              className="px-3 py-2 border border-orange-300 rounded-lg text-sm focus:ring-2 focus:ring-orange-400"
            >
              {[...Array(12)].map((_, i) => (
                <option key={i} value={i + 1}>
                  {new Date(2026, i).toLocaleString(i18n.language === 'th' ? 'th-TH' : 'en-US', { month: 'long' })}
                </option>
              ))}
            </select>
            <select
              value={selectedYear}
              onChange={(e) => setSelectedYear(parseInt(e.target.value, 10))}
              className="px-3 py-2 border border-orange-300 rounded-lg text-sm focus:ring-2 focus:ring-orange-400"
            >
              {[2023, 2024, 2025, 2026].map((year) => (
                <option key={year} value={year}>{year}</option>
              ))}
            </select>
          </div>
        </section>

        <section className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">
          <div className="bg-white rounded-xl border border-orange-200 p-5 shadow-sm">
            <p className="text-xs uppercase tracking-wide text-orange-700 font-semibold">{t('reports.dailyRevenue')}</p>
            <p className="text-3xl font-bold text-slate-900 mt-2">{formatCurrency(dailyReport?.totalAmount)}</p>
            <p className="text-sm text-slate-600 mt-2">{formatCount(dailyReport?.totalSales)} {t('reports.transactions')}</p>
          </div>
          <div className="bg-white rounded-xl border border-orange-200 p-5 shadow-sm">
            <p className="text-xs uppercase tracking-wide text-orange-700 font-semibold">{t('reports.monthlyRevenue')}</p>
            <p className="text-3xl font-bold text-slate-900 mt-2">{formatCurrency(monthlyReport?.totalAmount)}</p>
            <p className="text-sm text-slate-600 mt-2">{formatCount(monthlyReport?.totalSales)} {t('reports.transactions')}</p>
          </div>
          <div className="bg-white rounded-xl border border-orange-200 p-5 shadow-sm">
            <p className="text-xs uppercase tracking-wide text-orange-700 font-semibold">{t('reports.netProfit')}</p>
            <p className="text-3xl font-bold text-slate-900 mt-2">{formatCurrency(profitReport?.profit)}</p>
            <p className="text-sm text-slate-600 mt-2">{t('reports.margin')} {profitReport?.profitMargin || '0%'}</p>
          </div>
          <div className="bg-white rounded-xl border border-orange-200 p-5 shadow-sm">
            <p className="text-xs uppercase tracking-wide text-orange-700 font-semibold">{t('reports.inventoryValue')}</p>
            <p className="text-3xl font-bold text-slate-900 mt-2">{formatCurrency(inventoryReport?.totalValue)}</p>
            <p className="text-sm text-slate-600 mt-2">{formatCount(inventoryReport?.totalProducts)} {t('reports.products')}</p>
          </div>
        </section>

        <section className="grid grid-cols-1 xl:grid-cols-2 gap-6">
          <div className="bg-white rounded-xl border border-orange-200 p-5 shadow-sm">
            <h2 className="text-lg font-bold text-orange-900 mb-4 flex items-center gap-2">
              <FiBarChart2 className="text-orange-600" /> {t('reports.revenueOverview')}
            </h2>
            <div className="h-80">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={revenueChartData} barCategoryGap="30%">
                  <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                  <XAxis dataKey="label" />
                  <YAxis />
                  <Tooltip formatter={(value) => formatCurrency(value)} />
                  <Legend />
                  <Bar dataKey="revenue" fill="#38BDF8" radius={[8, 8, 0, 0]} name={t('reports.revenue')} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="bg-white rounded-xl border border-orange-200 p-5 shadow-sm">
            <h2 className="text-lg font-bold text-orange-900 mb-4 flex items-center gap-2">
              <FiPieChart className="text-orange-600" /> {t('reports.profitDistribution')}
            </h2>
            <div className="h-80">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={profitChartData}
                    cx="50%"
                    cy="50%"
                    outerRadius={95}
                    dataKey="value"
                    label={({ name, value }) => `${name}: ${formatCurrency(value)}`}
                  >
                    {profitChartData.map((entry, idx) => (
                      <Cell key={`${entry.name}-${idx}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip formatter={(value) => formatCurrency(value)} />
                  <Legend />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </div>
        </section>

        <section className="grid grid-cols-1 xl:grid-cols-2 gap-6">
          <div className="bg-white rounded-xl border border-orange-200 p-5 shadow-sm">
            <h2 className="text-lg font-bold text-orange-900 mb-4 flex items-center gap-2">
              <FiTrendingUp className="text-orange-700" /> {t('reports.dailySnapshot')}
            </h2>
            <div className="grid grid-cols-2 gap-3 text-sm">
              <div className="bg-orange-50 rounded-lg p-3 border border-orange-200">
                <p className="text-orange-700">{t('receipt.date')}</p>
                <p className="font-semibold text-slate-900 mt-1">{dailyReport?.date || '-'}</p>
              </div>
              <div className="bg-orange-50 rounded-lg p-3 border border-orange-200">
                <p className="text-orange-700">{t('reports.itemsSold')}</p>
                <p className="font-semibold text-slate-900 mt-1">{formatCount(dailyReport?.totalItems)}</p>
              </div>
              <div className="bg-orange-50 rounded-lg p-3 border border-orange-200">
                <p className="text-orange-700">{t('reports.transactions')}</p>
                <p className="font-semibold text-slate-900 mt-1">{formatCount(dailyReport?.totalSales)}</p>
              </div>
              <div className="bg-orange-50 rounded-lg p-3 border border-orange-200">
                <p className="text-orange-700">{t('reports.revenue')}</p>
                <p className="font-semibold text-slate-900 mt-1">{formatCurrency(dailyReport?.totalAmount)}</p>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-xl border border-orange-200 p-5 shadow-sm">
            <h2 className="text-lg font-bold text-orange-900 mb-4">{t('reports.selectedMonthSummary')}</h2>
            <div className="space-y-3 text-sm">
              <div className="flex items-center justify-between border-b border-orange-100 pb-2">
                <span className="text-orange-700">{t('reports.period')}</span>
                <span className="font-semibold text-slate-900">{selectedYear}-{String(selectedMonth).padStart(2, '0')}</span>
              </div>
              <div className="flex items-center justify-between border-b border-orange-100 pb-2">
                <span className="text-orange-700">{t('reports.transactions')}</span>
                <span className="font-semibold text-slate-900">{formatCount(monthlyReport?.totalSales)}</span>
              </div>
              <div className="flex items-center justify-between border-b border-orange-100 pb-2">
                <span className="text-orange-700">{t('reports.itemsSold')}</span>
                <span className="font-semibold text-slate-900">{formatCount(monthlyReport?.totalItems)}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-orange-700">{t('reports.revenue')}</span>
                <span className="font-semibold text-slate-900">{formatCurrency(monthlyReport?.totalAmount)}</span>
              </div>
            </div>
          </div>
        </section>

        <section className="bg-white rounded-xl border border-orange-200 p-5 shadow-sm">
          <h2 className="text-lg font-bold text-orange-900 mb-4 flex items-center gap-2">
            <FiAlertTriangle className="text-orange-600" /> {t('reports.lowStockProducts')}
          </h2>

          {loading ? (
            <p className="text-sm text-orange-700">{t('common.loading')}</p>
          ) : lowStockList.length === 0 ? (
            <p className="text-sm text-orange-700">{t('reports.noLowStockProducts')}</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="text-left text-orange-700 border-b border-orange-200">
                    <th className="pb-2 pr-3">{t('products.productName')}</th>
                    <th className="pb-2 pr-3">{t('products.barcode')}</th>
                    <th className="pb-2 pr-3">{t('inventory.quantity')}</th>
                  </tr>
                </thead>
                <tbody>
                  {lowStockList.map((product, idx) => (
                    <tr key={`${product.id || product.barcode || idx}`} className="border-b border-orange-100 last:border-b-0">
                      <td className="py-2 pr-3 font-medium text-orange-900">{product.name || '-'}</td>
                      <td className="py-2 pr-3 text-orange-800">{product.barcode || '-'}</td>
                      <td className="py-2 pr-3 text-orange-700 font-semibold">{formatCount(product.stock)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </main>
    </div>
  );
};

export default Reports;


