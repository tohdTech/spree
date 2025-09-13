import React, { useState, useEffect } from "react";
import { FaSearch, FaEye } from "react-icons/fa";
import { 
  adminFetchOrders,
  adminUpdateOrder as updateOrder
} from '../endpoints/adminServices';

export default function AdminOrders() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [showModal, setShowModal] = useState(false);
  const [updateError, setUpdateError] = useState(null);
  const [updating, setUpdating] = useState(false);
  const [isAdmin, setIsAdmin] = useState(false);

  useEffect(() => {
    loadOrders();
  }, []);

  const loadOrders = async () => {
    try {
      setLoading(true);
      const response = await adminFetchOrders();
      
      // Check if user is admin based on presence of user_email in first order
      const isAdminUser = response?.[0]?.user_email !== undefined;
      setIsAdmin(isAdminUser);

      let ordersList = Array.isArray(response) ? response : [];

      // Cache the orders with their current status
      const newCache = {};
      ordersList.forEach(order => {
        newCache[order.id] = order.status;
      });
      localStorage.setItem("orderStatuses", JSON.stringify(newCache));

      setOrders(ordersList);
    } catch (error) {
      console.error("Error loading orders:", error);
      setOrders([]);
    } finally {
      setLoading(false);
    }
  };

  const handleStatusChange = async (orderId, newStatus) => {
    if (!isAdmin) {
      setUpdateError("Only administrators can update order status");
      return;
    }
    
    if (updating) return;
    setUpdateError(null);
    setUpdating(true);

    try {
      await updateOrder(orderId, { status: newStatus });

      // Update local state immediately
      setOrders(prevOrders =>
        prevOrders.map(order =>
          order.id === orderId
            ? { ...order, status: newStatus }
            : order
        )
      );

      // Cache new status
      const cached = JSON.parse(localStorage.getItem("orderStatuses") || "{}");
      cached[orderId] = newStatus;
      localStorage.setItem("orderStatuses", JSON.stringify(cached));

      if (selectedOrder && selectedOrder.id === orderId) {
        setSelectedOrder(prev => ({ ...prev, status: newStatus }));
      }
    } catch (error) {
      setUpdateError(error.message || "Failed to update status");
    } finally {
      setUpdating(false);
    }
  };

  const getStatusColor = (status) => {
    const colors = {
      CREATED: "bg-yellow-100 text-yellow-800",
      PROCESSING: "bg-blue-100 text-blue-800",
      SHIPPED: "bg-green-100 text-green-800",
      DELIVERED: "bg-gray-100 text-gray-800",
      CANCELLED: "bg-red-100 text-red-800"
    };
    return colors[status] || "bg-gray-100 text-gray-800";
  };

  // Field getter that handles both admin and regular user responses
  const getOrderField = (order, field) => {
    if (!order) return "N/A";

    switch (field) {
      case "id": return order.id || "N/A";
      case "email": return isAdmin ? (order.user_email || "N/A") : "N/A";
      case "total": return order.total || "0.00";
      case "status": return order.status || "N/A";
      case "date": return order.created_at || "N/A";
      default: return order[field] || "N/A";
    }
  };

  const filteredOrders = orders.filter(order => {
    if (!order) return false;
    const searchLower = searchTerm.toLowerCase();
    return (
      String(getOrderField(order, "id")).toLowerCase().includes(searchLower) ||
      String(getOrderField(order, "email")).toLowerCase().includes(searchLower) ||
      String(getOrderField(order, "status")).toLowerCase().includes(searchLower)
    );
  });

  const formatDate = (dateValue) => {
    if (!dateValue) return "N/A";
    try {
      const date = new Date(dateValue);
      return date.toLocaleDateString();
    } catch {
      return dateValue.toString();
    }
  };

  const OrderDetailsModal = ({ order }) => {
    if (!order) return null;

    const address = order.shippingAddress || order.shipping_address || {};
    const items = order.items || order.orderItems || [];

    return (
      <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
        <div className="bg-white p-6 rounded-lg w-full max-w-2xl max-h-[90vh] overflow-y-auto">
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-2xl font-semibold">Order Details</h2>
            <button
              onClick={() => {
                setShowModal(false);
                setUpdateError(null);
              }}
              className="text-gray-500 hover:text-gray-700 text-2xl"
            >
              ×
            </button>
          </div>

          <div className="space-y-6">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <h3 className="font-medium mb-2">Order Information</h3>
                <p className="text-sm">Order ID: {getOrderField(order, "id")}</p>
                <p className="text-sm">Date: {formatDate(getOrderField(order, "date"))}</p>
                <p className="text-sm">Status: 
                  <span className={`ml-2 px-2 py-1 rounded-full text-xs ${getStatusColor(getOrderField(order, "status"))}`}>
                    {getOrderField(order, "status")}
                  </span>
                </p>
                <p className="text-sm">Total: ${getOrderField(order, "total")}</p>
              </div>

              <div>
                <h3 className="font-medium mb-2">Customer Information</h3>
                <p className="text-sm">Email: {getOrderField(order, "email")}</p>
              </div>
            </div>

            <div>
              <h3 className="font-medium mb-2">Shipping Address</h3>
              <p className="text-sm">{address.street || address.address_line_1 || "No street address"}</p>
              <p className="text-sm">
                {[
                  address.city,
                  address.state || address.province,
                  address.zipCode || address.postal_code || address.zip
                ].filter(Boolean).join(", ") || "No city/state information"}
              </p>
              <p className="text-sm">{address.country || "No country specified"}</p>
            </div>

            <div>
              <h3 className="font-medium mb-2">Order Items</h3>
              <div className="border rounded-lg overflow-hidden">
                <table className="min-w-full divide-y divide-gray-200">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-4 py-2 text-left text-xs font-medium text-gray-500">Item</th>
                      <th className="px-4 py-2 text-left text-xs font-medium text-gray-500">Qty</th>
                      <th className="px-4 py-2 text-left text-xs font-medium text-gray-500">Price</th>
                      <th className="px-4 py-2 text-left text-xs font-medium text-gray-500">Total</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-200">
                    {items.length > 0 ? (
                      items.map((item, index) => (
                        <tr key={item.id || item._id || index}>
                          <td className="px-4 py-2 text-sm">{item.name || item.product_name || item.title || "Unnamed item"}</td>
                          <td className="px-4 py-2 text-sm">{item.quantity || item.qty || 0}</td>
                          <td className="px-4 py-2 text-sm">₵{item.price || item.unit_price || "0.00"}</td>
                          <td className="px-4 py-2 text-sm">
                            ₵{((item.quantity || item.qty || 0) * (parseFloat(item.price || item.unit_price) || 0)).toFixed(2)}
                          </td>
                        </tr>
                      ))
                    ) : (
                      <tr>
                        <td colSpan="4" className="px-4 py-2 text-sm text-center text-gray-500">
                          No items in this order
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>

            {isAdmin && (
              <div>
                <h3 className="font-medium mb-2">Update Status</h3>
                {updateError && (
                  <div className="mb-4 p-3 text-sm text-red-600 bg-red-50 rounded border border-red-200">
                    <strong>Error:</strong> {updateError}
                  </div>
                )}
                <div className="flex gap-2">
                  <select
                    className={`flex-1 p-2 border rounded ${updateError ? "border-red-300" : "border-gray-300"}`}
                    value={getOrderField(order, "status")}
                    onChange={(e) => handleStatusChange(getOrderField(order, "id"), e.target.value)}
                    disabled={updating}
                  >
                    <option value="CREATED">Created</option>
                    <option value="PROCESSING">Processing</option>
                    <option value="SHIPPED">Shipped</option>
                    <option value="DELIVERED">Delivered</option>
                    <option value="CANCELLED">Cancelled</option>
                  </select>
                  {updating && (
                    <div className="flex items-center px-3 py-2 text-sm text-gray-500">
                      Updating...
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    );
  };

  if (loading) {
    return (
      <div className="p-6 flex items-center justify-center">
        <div className="text-lg">Loading orders...</div>
      </div>
    );
  }

  if (orders.length === 0) {
    return (
      <div className="p-6">
        <h1 className="text-3xl font-semibold mb-6">Orders</h1>
        <div className="bg-white rounded-lg shadow-md p-8 text-center">
          <p className="text-gray-500">No orders found.</p>
          <button 
            onClick={loadOrders}
            className="mt-4 px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600"
          >
            Refresh
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-semibold">Orders</h1>
        <div className="flex gap-2 items-center">
          <button 
            onClick={loadOrders}
            className="px-4 py-2 bg-gray-500 text-white rounded hover:bg-gray-600 text-sm"
            disabled={loading}
          >
            Refresh
          </button>
          <div className="relative">
            <input
              type="text"
              placeholder="Search orders..."
              className="pl-10 pr-4 py-2 border rounded-lg"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
            <FaSearch className="absolute left-3 top-3 text-gray-400" />
          </div>
        </div>
      </div>

      <div className="bg-white rounded-lg shadow-md overflow-hidden">
        <div className="overflow-x-auto">
          <table className="min-w-full">
            <thead>
              <tr className="bg-gray-50">
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">ID</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">User Email</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Total Price</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Created At</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {filteredOrders.length > 0 ? (
                filteredOrders.map((order) => (
                  <tr key={getOrderField(order, "id")} className="hover:bg-gray-50">
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm font-medium text-gray-900">
                        {getOrderField(order, "id")}
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm">
                      {getOrderField(order, "email")}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      ${getOrderField(order, "total")}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className={`px-2 py-1 text-xs rounded-full ${getStatusColor(getOrderField(order, "status"))}`}>
                        {getOrderField(order, "status")}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {formatDate(getOrderField(order, "date"))}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                      <button
                        onClick={() => {
                          setSelectedOrder(order);
                          setShowModal(true);
                          setUpdateError(null);
                        }}
                        className="text-blue-500 hover:text-blue-700 p-1"
                        title="View Order Details"
                      >
                        <FaEye />
                      </button>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="6" className="px-6 py-8 text-center text-gray-500">
                    {searchTerm ? "No orders match your search." : "No orders found."}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {showModal && selectedOrder && <OrderDetailsModal order={selectedOrder} />}
    </div>
  );
}
