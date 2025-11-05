import React, { useState, useMemo } from 'react';
import { BarChart3, TrendingUp, Loader2 } from 'lucide-react';
import { useDashboardData } from '../../hooks/useDashboardData';

const SalesChart: React.FC = () => {
  const [timeRange, setTimeRange] = useState<'week' | 'month' | 'year'>('week');
  const { salesData, stats, isLoading, error } = useDashboardData();

  // ✅ Format to whole number (no decimals)
  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-PH', {
      style: 'currency',
      currency: 'PHP',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(Math.round(amount)); // ✅ round to whole number
  };

  // 🔹 Define labels for each time range
  const labels = useMemo(() => {
    if (timeRange === 'week') {
      return ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
    } else if (timeRange === 'month') {
      return [
        'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
        'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'
      ];
    } else {
      const currentYear = new Date().getFullYear();
      return Array.from({ length: 5 }, (_, i) => (currentYear - 4 + i).toString());
    }
  }, [timeRange]);

  // 🔹 Transform & group sales data depending on time range
  const chartData = useMemo(() => {
    if (!salesData || salesData.length === 0) return [];

    if (timeRange === 'week') {
      return labels.map(label => {
        const found = salesData.find(d => d.day === label);
        return {
          label,
          sales: found ? Math.round(found.sales) : 0,
          orders: found ? found.orders : 0,
        };
      });
    }

    if (timeRange === 'month') {
      // ✅ Group by full month total
      const monthTotals: Record<string, { sales: number; orders: number }> = {};
      salesData.forEach(d => {
        const date = new Date(d.date);
        const monthLabel = date.toLocaleString('en-US', { month: 'short' });
        if (!monthTotals[monthLabel]) monthTotals[monthLabel] = { sales: 0, orders: 0 };
        monthTotals[monthLabel].sales += d.sales;
        monthTotals[monthLabel].orders += d.orders;
      });

      return labels.map(label => ({
        label,
        sales: Math.round(monthTotals[label]?.sales || 0),
        orders: monthTotals[label]?.orders || 0,
      }));
    }

    if (timeRange === 'year') {
      const yearTotals: Record<string, { sales: number; orders: number }> = {};
      salesData.forEach(d => {
        const date = new Date(d.date);
        const yearLabel = date.getFullYear().toString();
        if (!yearTotals[yearLabel]) yearTotals[yearLabel] = { sales: 0, orders: 0 };
        yearTotals[yearLabel].sales += d.sales;
        yearTotals[yearLabel].orders += d.orders;
      });

      return labels.map(label => ({
        label,
        sales: Math.round(yearTotals[label]?.sales || 0),
        orders: yearTotals[label]?.orders || 0,
      }));
    }

    return [];
  }, [salesData, labels, timeRange]);

  const maxSales = chartData.length > 0 ? Math.max(...chartData.map(d => d.sales)) : 0;
  const totalSales = chartData.reduce((sum, day) => sum + day.sales, 0);
  const totalOrders = chartData.reduce((sum, day) => sum + day.orders, 0);

  if (isLoading) {
    return (
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-4 sm:p-6">
        <div className="flex items-center justify-center h-48 sm:h-64">
          <div className="text-center">
            <Loader2 className="h-6 w-6 sm:h-8 sm:w-8 animate-spin text-blue-600 mx-auto mb-2" />
            <p className="text-sm sm:text-base text-gray-600">Loading sales data...</p>
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
        <div className="flex items-center justify-center h-64">
          <div className="text-center text-red-600">
            <p>Failed to load sales data</p>
            <p className="text-sm text-gray-500 mt-1">{error}</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-4 sm:p-6">
      {/* 🔹 HEADER */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between mb-4 sm:mb-6 gap-4">
        <div className="flex items-center space-x-3">
          <BarChart3 className="h-5 w-5 sm:h-6 sm:w-6 text-blue-600" />
          <div>
            <h3 className="text-base sm:text-lg font-semibold text-gray-900">Sales Overview</h3>
            <p className="text-sm text-gray-500">
              {timeRange === 'week' && `Week of ${new Date().toLocaleString('en-US', { month: 'long', year: 'numeric' })}`}
              {timeRange === 'month' && `${new Date().getFullYear()} (Monthly Totals)`}
              {timeRange === 'year' && 'Last 5 Years Summary'}
            </p>
          </div>
        </div>

        {/* 🔹 TIME RANGE BUTTONS */}
        <div className="flex space-x-1 sm:space-x-2">
          {['week', 'month', 'year'].map((range) => (
            <button
              key={range}
              onClick={() => setTimeRange(range as 'week' | 'month' | 'year')}
              className={`px-2 sm:px-3 py-1 text-xs sm:text-sm font-medium rounded-md transition-colors duration-200 ${
                timeRange === range
                  ? 'bg-blue-100 text-blue-700'
                  : 'text-gray-500 hover:text-gray-700'
              }`}
            >
              {range.charAt(0).toUpperCase() + range.slice(1)}
            </button>
          ))}
        </div>
      </div>

      {/* 🔹 BAR CHART */}
      <div className="h-48 sm:h-64 flex items-end space-x-2 sm:space-x-3">
        {chartData.length > 0 ? chartData.map((data, index) => (
          <div key={index} className="flex-1 flex flex-col items-center">
            <div className="w-full flex flex-col items-center space-y-1 sm:space-y-2">
              <div
                className="w-full bg-blue-600 rounded-t-md transition-all duration-500 ease-out hover:bg-blue-700 cursor-pointer"
                style={{
                  height: `${maxSales > 0 ? (data.sales / maxSales) * (window.innerWidth < 640 ? 120 : 180) : 20}px`,
                  minHeight: '20px',
                }}
                title={`${formatCurrency(data.sales)} - ${data.orders} orders`}
              />
              <div className="text-center">
                <p className="text-xs font-medium text-gray-900">
                  {data.sales > 1000 ? `${(data.sales / 1000).toFixed(1)}k` : data.sales}
                </p>
                <p className="text-xs text-gray-500">{data.label}</p>
              </div>
            </div>
          </div>
        )) : (
          <div className="flex-1 flex items-center justify-center h-full">
            <p className="text-sm text-gray-500">No sales data available</p>
          </div>
        )}
      </div>

      {/* 🔹 FOOTER STATS */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between mt-4 sm:mt-6 pt-4 border-t border-gray-200 gap-4">
        <div className="flex items-center space-x-2 sm:space-x-4">
          <TrendingUp className="h-4 w-4 text-emerald-600" />
          <span className={`text-sm font-medium ${
            stats.salesGrowth >= 0 ? 'text-emerald-600' : 'text-red-600'
          }`}>
            {stats.salesGrowth >= 0 ? '+' : ''}{stats.salesGrowth.toFixed(1)}%
          </span>
          <span className="text-sm text-gray-500">vs previous period</span>
        </div>

        <div className="text-left sm:text-right">
          <p className="text-sm text-gray-500">
            {timeRange === 'week' && 'Total Sales (7 days)'}
            {timeRange === 'month' && `Total Sales (${new Date().getFullYear()})`}
            {timeRange === 'year' && 'Total Sales (5 years)'}
          </p>
          <p className="text-base sm:text-lg font-bold text-gray-900">{formatCurrency(totalSales)}</p>
          <p className="text-xs text-gray-500">{totalOrders} orders</p>
        </div>
      </div>
    </div>
  );
};

export default SalesChart;
