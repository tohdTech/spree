import React, { useEffect, useState } from "react";
import { useLocation } from "react-router-dom";
import {
  fetchOrders,
  fetchOrderById,
  cancelOrder,
  fetchProducts,
} from "../endpoints/Services";

export default function Orders() {
  const location = useLocation();
  const [showPaymentSuccess, setShowPaymentSuccess] = useState(false);
  const [orders, setOrders] = useState([]);
  const [productMap, setProductMap] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [canceling, setCanceling] = useState(false);
  const [cancelError, setCancelError] = useState(null);

  useEffect(() => {
    const params = new URLSearchParams(location.search);
    if (params.get("payment") === "success") {
      setShowPaymentSuccess(true);
      window.history.replaceState({}, document.title, location.pathname);
    }
  }, [location.search, location.pathname]);

  const loadOrders = () => {
    setLoading(true);
    fetchOrders()
      .then(setOrders)
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    Promise.all([fetchOrders(), fetchProducts()])
      .then(([ordersData, productsData]) => {
        setOrders(ordersData);
        const map = {};
        productsData.forEach((p) => {
          map[p.id] = p;
        });
        setProductMap(map);
      })
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  const handleSelectOrder = async (orderId) => {
    setLoading(true);
    setError(null);
    try {
      const order = await fetchOrderById(orderId);
      if (order.order_items && productMap) {
        order.order_items = order.order_items.map((item) => {
          const product = productMap[item.product_id] || {};
          return { ...item, product };
        });
      }
      setSelectedOrder(order);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleCancelOrder = async (orderId) => {
    setCanceling(true);
    setCancelError(null);
    try {
      await cancelOrder(orderId);
      setSelectedOrder(null);
      loadOrders();
    } catch (err) {
      setCancelError(err.message);
    } finally {
      setCanceling(false);
    }
  };

  const getStatusBadge = (status) => {
    const base =
      "inline-block px-3 py-1 text-sm font-medium rounded-full capitalize";
    switch (status) {
      case "COMPLETED":
      case "DELIVERED":
      case "SHIPPED":
        return `${base} bg-green-100 text-green-700`;
      case "CREATED":
      case "AWAITING_PAYMENT":
      case "PROCESSING":
        return `${base} bg-yellow-100 text-yellow-700`;
      case "CANCELLED":
      case "FAILED":
        return `${base} bg-red-100 text-red-700`;
      default:
        return `${base} bg-gray-100 text-gray-700`;
    }
  };

  if (loading) return <div className="text-center py-8">Loading orders...</div>;
  if (error)
    return <div className="text-center text-red-600">Error: {error}</div>;

  // Order Detail View
  if (selectedOrder) {
    return (
      <div className="max-w-3xl mx-auto p-4">
        <button
          onClick={() => setSelectedOrder(null)}
          className="text-blue-600 hover:underline mb-4"
        >
          &larr; Back to Orders
        </button>

        <div className="bg-white shadow rounded-lg p-6 mb-6">
          <h2 className="text-2xl font-bold mb-2">
            Order #{selectedOrder.id}
          </h2>
          <p className="mb-2">
            Status:{" "}
            <span className={getStatusBadge(selectedOrder.status)}>
              {selectedOrder.status}
            </span>
          </p>
          <p className="mb-4 text-lg font-semibold">
            Total: ₵{selectedOrder.total}
          </p>
        </div>

        <h3 className="text-xl font-semibold mb-3">Items</h3>
        <div className="space-y-4">
          {selectedOrder.order_items?.map((item) => (
            <div
              key={item.id}
              className="flex items-center bg-white shadow rounded-lg p-4"
            >
              {item.product?.image && (
                <img
                  src={item.product.image}
                  alt={item.product_name}
                  className="w-16 h-16 object-cover rounded mr-4"
                />
              )}
              <div>
                <p className="font-medium">{item.product_name}</p>
                <p className="text-sm text-gray-500">
                  {item.quantity} × ₵{item.unit_price}
                </p>
                <p className="text-gray-700 font-semibold">
                  ₵{item.line_total}
                </p>
              </div>
            </div>
          ))}
        </div>

        {(selectedOrder.status === "CREATED" ||
          selectedOrder.status === "AWAITING_PAYMENT") && (
          <button
            onClick={() => handleCancelOrder(selectedOrder.id)}
            disabled={canceling}
            className="mt-6 px-4 py-2 bg-red-600 text-white rounded hover:bg-red-700 disabled:opacity-50"
          >
            {canceling ? "Cancelling..." : "Cancel Order"}
          </button>
        )}
        {cancelError && <div className="text-red-600 mt-2">{cancelError}</div>}
      </div>
    );
  }

  // Orders List View
  return (
    <div className="max-w-3xl mx-auto p-4">
      {showPaymentSuccess && (
        <div className="mb-6 p-4 rounded bg-green-100 text-green-800 border border-green-200">
          Payment successful! Your order has been placed.
        </div>
      )}

      <h2 className="text-3xl font-bold mb-6">Your Orders</h2>

      <div className="space-y-4">
        {orders.map((order) => (
          <div
            key={order.id}
            className="bg-white shadow rounded-lg p-4 flex justify-between items-center"
          >
            <div>
              <p className="font-semibold">Order #{order.id}</p>
              <p className="text-gray-600">₵{order.total}</p>
              <span className={getStatusBadge(order.status)}>
                {order.status}
              </span>
            </div>
            <button
              onClick={() => handleSelectOrder(order.id)}
              className="px-3 py-1 bg-black text-white rounded hover:bg-gray-800"
            >
              View Details
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
