import React from "react";

export default function AdminAnalytics({ summary }) {
  if (!summary) return null;

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
      <div>
        <h3>Total Orders</h3>
        <p>{summary.totalOrders}</p>
      </div>
      <div>
        <h3>Total Revenue</h3>
        <p>${summary.totalRevenue.toFixed(2)}</p>
      </div>
      <div>
        <h3>Total Users</h3>
        <p>{summary.totalUsers}</p>
      </div>
      <div>
        <h3>Total Products</h3>
        <p>{summary.totalProducts}</p>
      </div>
      <div>
        <h3>Total Payments</h3>
        <p>{summary.totalPayments}</p>
      </div>
      <div>
        <h3>Verified Payments</h3>
        <p>{summary.verifiedPayments}</p>
      </div>
      <div>
        <h3>Average Order Value</h3>
        <p>${summary.averageOrderValue.toFixed(2)}</p>
      </div>
      <div>
        <h3>Conversion Rate</h3>
        <p>{summary.conversionRate}%</p>
      </div>
    </div>
  );
}
