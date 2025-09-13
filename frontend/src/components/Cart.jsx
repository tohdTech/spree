import React, { useEffect, useState } from "react";
import {
  fetchCart,
  updateCartItem,
  removeCartItem,
  clearCart,
} from "../endpoints/Services";

export default function Cart() {
  const [cart, setCart] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [updating, setUpdating] = useState(false);
  const [actionError, setActionError] = useState(null);

  const loadCart = () => {
    setLoading(true);
    fetchCart()
      .then(setCart)
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadCart();
  }, []);

  const handleUpdateQuantity = async (itemId, quantity) => {
    if (quantity < 1) return;
    setCart((prevCart) => ({
      ...prevCart,
      items: prevCart.items.map((item) =>
        item.id === itemId ? { ...item, quantity } : item
      ),
    }));
    setUpdating(true);
    setActionError(null);
    try {
      await updateCartItem(itemId, quantity);
      loadCart();
    } catch (err) {
      setActionError(err.message);
      loadCart();
    } finally {
      setUpdating(false);
    }
  };

  const handleRemoveItem = async (itemId) => {
    setUpdating(true);
    setActionError(null);
    try {
      await removeCartItem(itemId);
      loadCart();
    } catch (err) {
      setActionError(err.message);
    } finally {
      setUpdating(false);
    }
  };

  const handleClearCart = async () => {
    setUpdating(true);
    setActionError(null);
    try {
      await clearCart();
      loadCart();
    } catch (err) {
      setActionError(err.message);
    } finally {
      setUpdating(false);
    }
  };

  if (loading) return <div className="text-center py-8">Loading cart...</div>;
  if (error) return <div className="text-center text-red-600">Error: {error}</div>;
  if (!cart || !cart.items || cart.items.length === 0)
    return <div className="text-center py-8 text-gray-600">Your cart is empty.</div>;

  return (
    <div className="max-w-4xl mx-auto p-4">
      <h2 className="text-3xl font-bold mb-6 text-center md:text-left">
        Your Cart
      </h2>

      {actionError && <div className="text-red-600 mb-4">{actionError}</div>}

      <div className="space-y-4">
        {cart.items.map((item) => (
          <div
            key={item.id}
            className="bg-white shadow rounded-lg p-4 grid grid-cols-1 md:grid-cols-3 gap-4"
          >
            {/* Product image */}
            {item.product?.image && (
              <img
                src={item.product.image}
                alt={item.product.name}
                className="w-full h-32 object-cover rounded md:h-24"
              />
            )}

            {/* Product details */}
            <div className="flex flex-col justify-center">
              <p className="font-semibold text-lg">{item.product?.name}</p>
              <p className="text-gray-500">₵{item.product?.price}</p>
              <p className="text-sm text-gray-400 mt-1">
                Subtotal: ₵
                {item.product
                  ? (item.product.price * item.quantity).toFixed(2)
                  : ""}
              </p>
            </div>

            {/* Actions */}
            <div className="flex flex-col items-center justify-center space-y-3">
              <div className="flex items-center space-x-2">
                <button
                  onClick={() =>
                    handleUpdateQuantity(item.id, item.quantity - 1)
                  }
                  disabled={updating || item.quantity <= 1}
                  className="w-8 h-8 flex items-center justify-center rounded bg-gray-200 hover:bg-gray-300 disabled:opacity-50"
                >
                  -
                </button>
                <span className="w-8 text-center">{item.quantity}</span>
                <button
                  onClick={() =>
                    handleUpdateQuantity(item.id, item.quantity + 1)
                  }
                  disabled={updating}
                  className="w-8 h-8 flex items-center justify-center rounded bg-gray-200 hover:bg-gray-300 disabled:opacity-50"
                >
                  +
                </button>
              </div>
              <button
                onClick={() => handleRemoveItem(item.id)}
                disabled={updating}
                className="text-red-600 hover:underline text-sm"
              >
                Remove
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Summary */}
      <div className="mt-8 bg-white shadow rounded-lg p-6 flex flex-col md:flex-row justify-between items-center">
        <strong className="text-xl">Total: ₵{cart.total}</strong>
        <div className="mt-4 md:mt-0 space-x-3">
          <button
            onClick={handleClearCart}
            disabled={updating}
            className="px-4 py-2 bg-gray-200 hover:bg-gray-300 rounded"
          >
            Clear Cart
          </button>
          <button
            onClick={() => (window.location.href = "/checkout")}
            disabled={updating}
            className="px-4 py-2 bg-black text-white rounded hover:bg-gray-800"
          >
            Checkout
          </button>
        </div>
      </div>
    </div>
  );
}
