import React from 'react';
import { FiBarChart2, FiPieChart } from 'react-icons/fi';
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

const ReportsCharts = ({ t, revenueChartData, profitChartData, formatCurrency }) => (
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
);

export default ReportsCharts;

