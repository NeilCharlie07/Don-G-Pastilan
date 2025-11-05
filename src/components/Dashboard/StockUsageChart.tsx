import React, { useState } from 'react';
import { TrendingDown, Package, Loader2 } from 'lucide-react';
import { useDashboardData } from '../../hooks/useDashboardData';

const StockUsageChart: React.FC = () => {
  const { lowStockAlerts, stats, isLoading, error } = useDashboardData();
 

  if (isLoading) {
    return (
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-4 sm:p-6">
        <div className="flex items-center justify-center h-48 sm:h-64">
          <div className="text-center">
            <Loader2 className="h-6 w-6 sm:h-8 sm:w-8 animate-spin text-blue-600 mx-auto mb-2" />
            <p className="text-sm sm:text-base text-gray-600">Loading stock data...</p>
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
            <p>Failed to load stock data</p>
            <p className="text-sm text-gray-500 mt-1">{error}</p>
          </div>
        </div>
      </div>
    );
  }

  // ✅ Fix NaN issue
  const getStockUsagePercentage = (current: number, minimum: number) => {
    const safeCurrent = Number(current) || 0;
    const safeMinimum = Number(minimum) || 1; // avoid division by zero
    return Math.min((safeCurrent / (safeMinimum * 2)) * 100, 100);
  };

  const sortedAlerts = [...lowStockAlerts].sort((a, b) => {
    if (a.current_stock === 0 && b.current_stock > 0) return -1;
    if (b.current_stock === 0 && a.current_stock > 0) return 1;
    return a.current_stock - b.current_stock;
  });

  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-4 sm:p-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between mb-4 sm:mb-6 gap-4">
        <div className="flex items-center space-x-3">
          <TrendingDown className="h-5 w-5 sm:h-6 sm:w-6 text-amber-600" />
          <h3 className="text-base sm:text-lg font-semibold text-gray-900">Stock Usage Overview</h3>
        </div>

        
      </div>

      <div className="space-y-3 sm:space-y-4">
        {sortedAlerts.length > 0 ? (
          sortedAlerts.slice(0, 5).map((item) => {
            const currentStock = Number(item.current_stock) || 0;
            const minimumStock = Number(item.minimum_stock) || 1;
            const usagePercentage = getStockUsagePercentage(currentStock, minimumStock);
            const isOutOfStock = currentStock === 0;

            return (
              <div key={item.id} className="space-y-2">
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-2 min-w-0 flex-1">
                    <Package className="h-4 w-4 text-gray-400 flex-shrink-0" />
                    <span className="text-sm font-medium text-gray-900 truncate">{item.name}</span>
                  </div>
                  <div className="text-right flex-shrink-0 ml-2">
                    <span className="text-sm font-medium text-gray-900">
                      {currentStock} {item.unit || ''}
                    </span>
                    <span className="text-xs text-gray-500 ml-1">
                      (min: {minimumStock})
                    </span>
                  </div>
                </div>

                <div className="w-full bg-gray-200 rounded-full h-2">
                  <div
                    className={`h-2 rounded-full transition-all duration-500 ${
                      isOutOfStock
                        ? 'bg-red-500'
                        : usagePercentage < 30
                        ? 'bg-amber-500'
                        : 'bg-green-500'
                    }`}
                    style={{ width: `${isOutOfStock ? 100 : usagePercentage}%` }}
                  />
                </div>

                <div className="flex items-center justify-between text-xs">
                  <span
                    className={`font-medium ${
                      isOutOfStock
                        ? 'text-red-600'
                        : usagePercentage < 30
                        ? 'text-amber-600'
                        : 'text-green-600'
                    }`}
                  >
                    {isOutOfStock
                      ? 'Out of Stock'
                      : `${Math.round(usagePercentage)}% remaining`}
                  </span>
                  {item.menu_items && item.menu_items.length > 0 && (
                    <span className="text-gray-500">
                      {item.menu_items.length} menu item
                      {item.menu_items.length > 1 ? 's' : ''}
                    </span>
                  )}
                </div>
              </div>
            );
          })
        ) : (
          <div className="text-center py-6 sm:py-8">
            <Package className="h-10 w-10 sm:h-12 sm:w-12 text-gray-400 mx-auto mb-4" />
            <p className="text-sm sm:text-base text-gray-500">No stock alerts</p>
            <p className="text-xs sm:text-sm text-gray-400 mt-1">
              All inventory items are well stocked
            </p>
          </div>
        )}
      </div>

      {sortedAlerts.length > 0 && (
        <div className="mt-4 sm:mt-6 pt-4 border-t border-gray-200">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between text-sm gap-3">
            <div className="flex flex-col sm:flex-row sm:items-center space-y-2 sm:space-y-0 sm:space-x-4">
              <div className="flex items-center space-x-2">
                <div className="w-3 h-3 bg-red-500 rounded-full"></div>
                <span className="text-gray-600">
                  Out of Stock ({Number(stats.outOfStockItems) || 0})
                </span>
              </div>
              <div className="flex items-center space-x-2">
                <div className="w-3 h-3 bg-amber-500 rounded-full"></div>
                <span className="text-gray-600">
                  Low Stock ({Number(stats.lowStockItems) || 0})
                </span>
              </div>
            </div>
            
          </div>
        </div>
      )}
    </div>
  );
};

export default StockUsageChart;
