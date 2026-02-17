import { formatTHB } from './currency';

const toNumber = (value) => Number(value || 0);

export const buildReportCsvRows = ({
  selectedYear,
  selectedMonth,
  dailyReport,
  monthlyReport,
  profitReport,
  inventoryReport,
  locale = 'en-US',
}) => {
  const exportedAt = new Date();
  const monthPeriod = `${selectedYear}-${String(selectedMonth).padStart(2, '0')}`;
  const rows = [];

  const addTextRow = (section, metric, value) => {
    rows.push({
      section,
      metric,
      value_number: '',
      value_text: value ?? '',
      unit: '',
      formatted_value: value ?? '',
      locale,
    });
  };

  const addCountRow = (section, metric, value) => {
    const numeric = toNumber(value);
    rows.push({
      section,
      metric,
      value_number: numeric,
      value_text: '',
      unit: 'count',
      formatted_value: numeric.toLocaleString(locale),
      locale,
    });
  };

  const addCurrencyRow = (section, metric, value) => {
    const numeric = toNumber(value);
    rows.push({
      section,
      metric,
      value_number: numeric,
      value_text: '',
      unit: 'THB',
      formatted_value: formatTHB(numeric, locale),
      locale,
    });
  };

  addTextRow('meta', 'generated_at_iso', exportedAt.toISOString());
  addTextRow('meta', 'generated_at_local', exportedAt.toLocaleString(locale));
  addTextRow('daily_sales', 'date', dailyReport?.date || '-');
  addCountRow('daily_sales', 'transactions', dailyReport?.totalSales);
  addCurrencyRow('daily_sales', 'revenue', dailyReport?.totalAmount);
  addCountRow('daily_sales', 'items', dailyReport?.totalItems);
  addTextRow('monthly_sales', 'period', monthPeriod);
  addCountRow('monthly_sales', 'transactions', monthlyReport?.totalSales);
  addCurrencyRow('monthly_sales', 'revenue', monthlyReport?.totalAmount);
  addCountRow('monthly_sales', 'items', monthlyReport?.totalItems);
  addCurrencyRow('profit_summary', 'revenue', profitReport?.totalRevenue);
  addCurrencyRow('profit_summary', 'cost', profitReport?.totalCost);
  addCurrencyRow('profit_summary', 'net_profit', profitReport?.profit);
  addTextRow('profit_summary', 'margin', profitReport?.profitMargin || '0%');
  addCountRow('inventory', 'total_products', inventoryReport?.totalProducts);
  addCurrencyRow('inventory', 'inventory_value', inventoryReport?.totalValue);
  addCountRow('inventory', 'low_stock_count', inventoryReport?.lowStockProducts?.length);

  return rows;
};

