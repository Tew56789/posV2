import { buildReportCsvRows } from './reportsExport';

describe('buildReportCsvRows', () => {
  test('builds stable csv row schema', () => {
    const rows = buildReportCsvRows({
      selectedYear: 2026,
      selectedMonth: 2,
      dailyReport: { date: '2026-02-17', totalSales: 10, totalAmount: 1500, totalItems: 21 },
      monthlyReport: { totalSales: 200, totalAmount: 30000, totalItems: 450 },
      profitReport: { totalRevenue: 30000, totalCost: 21000, profit: 9000, profitMargin: '30%' },
      inventoryReport: { totalProducts: 300, totalValue: 120000, lowStockProducts: [{}, {}] },
      locale: 'en-US',
    });

    expect(rows).toHaveLength(17);
    expect(rows[0]).toHaveProperty('section');
    expect(rows[0]).toHaveProperty('metric');
    expect(rows[0]).toHaveProperty('value_number');
    expect(rows[0]).toHaveProperty('value_text');
    expect(rows[0]).toHaveProperty('unit');
    expect(rows[0]).toHaveProperty('formatted_value');
    expect(rows[0]).toHaveProperty('locale', 'en-US');

    const revenueRow = rows.find((row) => row.section === 'daily_sales' && row.metric === 'revenue');
    expect(revenueRow.unit).toBe('THB');
    expect(revenueRow.value_number).toBe(1500);
    expect(revenueRow.formatted_value).toBe('\u0E3F1,500.00');
  });
});

