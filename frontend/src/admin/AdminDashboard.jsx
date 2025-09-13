import React, { useState, useEffect, useCallback } from "react";
import { FaShoppingCart, FaUsers, FaDollarSign, FaChartLine } from "react-icons/fa";
import {
  LineChart,
  Line,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer
} from "recharts";
import { fetchAnalytics } from '../endpoints/adminServices';

export default function AdminDashboard() {
  const [analytics, setAnalytics] = useState(null);
  const [loading, setLoading] = useState(true);
  const [timeRange, setTimeRange] = useState('all');

  const loadAnalytics = useCallback(async () => {
    try {
      setLoading(true);
      const data = await fetchAnalytics(timeRange);

      if (!data) {
        throw new Error('No data received from the analytics endpoint');
      }

      const summary = data.summary || {};
      const salesTrend = data.salesTrend || data.revenueData || [];
      const topProducts = data.topProducts || data.top_products || [];
      const recentOrders = data.recentOrders || data.recent_orders || [];
      const categoryDistribution = data.categoryDistribution || data.category_distribution || [];
      const paymentMetrics = data.paymentMetrics || data.payment_metrics || {};

      setAnalytics({
        totalRevenue: summary.totalRevenue ?? summary.total_revenue ?? data.totalRevenue ?? data.revenue ?? 0,
        totalOrders: summary.totalOrders ?? summary.total_orders ?? data.totalOrders ?? data.total_orders ?? 0,
        totalCustomers: summary.totalCustomers ?? summary.total_customers ?? data.totalCustomers ?? data.total_customers ?? 0,
        averageOrderValue: summary.averageOrderValue ?? summary.average_order_value ?? 0,
        conversionRate: summary.conversionRate ?? summary.conversion_rate ?? 0,
        revenueData: salesTrend,
        salesTrend,
        topProducts,
        recentOrders,
        categoryDistribution,
        paymentMetrics: {
          totalPayments: paymentMetrics.totalPayments ?? paymentMetrics.total_payments ?? 0,
          verifiedPayments: paymentMetrics.verifiedPayments ?? paymentMetrics.verified_payments ?? 0,
          verificationRate: paymentMetrics.verificationRate ?? paymentMetrics.verification_rate ?? 0
        }
      });
    } catch (error) {
      console.error('Error loading analytics:', error?.response?.data || error.message);
      setAnalytics({
        error: true,
        message: 'Failed to load analytics data. Please try again later.'
      });
    } finally {
      setLoading(false);
    }
  }, [timeRange]);

  useEffect(() => {
    loadAnalytics();
  }, [loadAnalytics]);

  const formatCurrency = (value) => {
    return new Intl.NumberFormat('en-GH', {
      style: 'currency',
      currency: 'GHS'
    }).format(value);
  };

  const getStatusColor = (status) => {
    const colors = {
      completed: "bg-green-100 text-green-800",
      processing: "bg-blue-100 text-blue-800",
      pending: "bg-yellow-100 text-yellow-800",
      cancelled: "bg-red-100 text-red-800"
    };
    return colors[status] || "bg-gray-100 text-gray-800";
  };

  if (loading) {
    return (
      <div className="p-6 flex items-center justify-center">
        <div className="text-lg">Loading analytics data...</div>
      </div>
    );
  }

  if (analytics?.error) {
    return (
      <div className="p-6">
        <div className="flex justify-between items-center mb-6">
          <h1 className="text-2xl font-semibold">Dashboard</h1>
          <button
            onClick={loadAnalytics}
            className="px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600"
          >
            Retry
          </button>
        </div>
        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded">
          <p className="font-medium">Error Loading Analytics</p>
          <p className="text-sm">{analytics.message}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-semibold">Dashboard</h1>
        <select
          className="border rounded-lg px-3 py-2 text-sm"
          value={timeRange}
          onChange={(e) => setTimeRange(e.target.value)}
        >
          <option value="all">All Time</option>
          <option value="today">Today</option>
          <option value="week">This Week</option>
          <option value="month">This Month</option>
        </select>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <div className="bg-white rounded-lg shadow p-4">
          <div className="flex items-center">
            <div className="p-2 rounded-full bg-blue-100 text-blue-500">
              <FaDollarSign size={18} />
            </div>
            <div className="ml-3">
              <p className="text-gray-500 text-xs">Revenue</p>
              <p className="text-lg font-semibold truncate">
                {analytics?.totalRevenue ? formatCurrency(analytics.totalRevenue) : formatCurrency(0)}
              </p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow p-4">
          <div className="flex items-center">
            <div className="p-2 rounded-full bg-green-100 text-green-500">
              <FaShoppingCart size={18} />
            </div>
            <div className="ml-3">
              <p className="text-gray-500 text-xs">Orders</p>
              <p className="text-lg font-semibold truncate">{analytics?.totalOrders || 0}</p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow p-4">
          <div className="flex items-center">
            <div className="p-2 rounded-full bg-purple-100 text-purple-500">
              <FaChartLine size={18} />
            </div>
            <div className="ml-3">
              <p className="text-gray-500 text-xs">Avg. Order Value</p>
              <p className="text-lg font-semibold truncate">
                {analytics?.totalOrders ? formatCurrency(analytics.totalRevenue / analytics.totalOrders) : formatCurrency(0)}
              </p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow p-4">
          <div className="flex items-center">
            <div className="p-2 rounded-full bg-yellow-100 text-yellow-500">
              <FaUsers size={18} />
            </div>
            <div className="ml-3">
              <p className="text-gray-500 text-xs">Customers</p>
              <p className="text-lg font-semibold truncate">{analytics?.totalCustomers || 0}</p>
            </div>
          </div>
        </div>
      </div>

      {/* <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6"> */}
        {/* Sales Chart */}
      <div className="bg-white rounded-lg shadow p-4 mb-6">
        <h2 className="text-lg font-semibold mb-3">Sales Overview</h2>
        <div className="h-80 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={analytics?.revenueData || []}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis
                dataKey="date"
                tickFormatter={(date) => new Date(date).toLocaleDateString()}
              />
              <YAxis />
              <Tooltip
                formatter={(value) => formatCurrency(value)}
                labelFormatter={(date) => new Date(date).toLocaleDateString()}
              />
              <Legend />
              <Line
                type="monotone"
                dataKey="sales"
                stroke="#3B82F6"
                strokeWidth={2}
                name="Revenue"
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>

      
      {/* Top Products */}
      <div className="bg-white rounded-lg shadow p-4 mb-6">
        <h2 className="text-lg font-semibold mb-3">Top Products</h2>
        <div className="h-80 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={analytics?.topProducts || []} barSize={25}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="name" />
              <YAxis />
              <Tooltip />
              <Legend />
              <Bar dataKey="sales" fill="#3B82F6" name="Units Sold" />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>


      {/* Recent Orders */}
      <div className="bg-white rounded-lg shadow overflow-hidden">
        <div className="px-4 py-3 border-b">
          <h2 className="text-lg font-semibold">Recent Orders</h2>
        </div>
        <div className="overflow-x-auto">
          <table className="min-w-full text-sm">
            <thead>
              <tr className="bg-gray-50">
                <th className="px-4 py-2 text-left font-medium text-gray-500 uppercase tracking-wider">Order ID</th>
                <th className="px-4 py-2 text-left font-medium text-gray-500 uppercase tracking-wider">Customer</th>
                <th className="px-4 py-2 text-left font-medium text-gray-500 uppercase tracking-wider">Amount</th>
                <th className="px-4 py-2 text-left font-medium text-gray-500 uppercase tracking-wider">Status</th>
                <th className="px-4 py-2 text-left font-medium text-gray-500 uppercase tracking-wider">Date</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {(analytics?.recentOrders || []).map((order) => (
                <tr key={order.id}>
                  <td className="px-4 py-2 whitespace-nowrap font-medium text-gray-900">
                    {order.orderNumber}
                  </td>
                  <td className="px-4 py-2 whitespace-nowrap text-gray-500">
                    {order.customer}
                  </td>
                  <td className="px-4 py-2 whitespace-nowrap text-gray-500">
                    {formatCurrency(order.total)}
                  </td>
                  <td className="px-4 py-2 whitespace-nowrap">
                    <span className={`px-2 py-1 text-xs rounded-full ${getStatusColor(order.status)}`}>
                      {order.status}
                    </span>
                  </td>
                  <td className="px-4 py-2 whitespace-nowrap text-gray-500">
                    {new Date(order.date).toLocaleDateString()}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
