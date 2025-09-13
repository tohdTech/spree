import React, { useEffect, useState } from 'react';
import { fetchCart, fetchDeliveryAddresses, checkoutInit } from '../endpoints/Services';
import DeliveryAddresses from './DeliveryAddresses';

export default function Checkout({ onSuccess }) {
  const [cart, setCart] = useState(null);
  const [addresses, setAddresses] = useState([]);
  const [selectedAddress, setSelectedAddress] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState(null);
  const [paymentUrl, setPaymentUrl] = useState(null);
  const [showAddressModal, setShowAddressModal] = useState(false);
  // Email validation states
  const [email, setEmail] = useState('');
  const [emailError, setEmailError] = useState('');
  const [showEmailInput, setShowEmailInput] = useState(false);

  useEffect(() => {
    const loadCheckoutData = async () => {
      setLoading(true);
      try {
        const [cartData, addressData] = await Promise.all([
          fetchCart(),
          fetchDeliveryAddresses()
        ]);
        
        setCart(cartData);
        setAddresses(addressData);
        
        if (addressData.length > 0) {
          const defaultAddress = addressData.find(a => a.is_default) || addressData[0];
          setSelectedAddress(defaultAddress.id);
          setShowAddressModal(false);
        } else {
          setShowAddressModal(true);
        }
      } catch (err) {
        console.error('Error loading checkout data:', err);
        setError(err.message || 'Failed to load checkout data');
      } finally {
        setLoading(false);
      }
    };

    loadCheckoutData();
  }, []);

  useEffect(() => {
    if (addresses.length === 0 && !loading) {
      setShowAddressModal(true);
    }
  }, [addresses.length, loading]);

  const handleCheckout = async (e) => {
    e.preventDefault();
    setEmailError('');
    if (!selectedAddress) {
      setSubmitError('Please select a delivery address');
      return;
    }
    // If email input is shown, validate email format
    if (showEmailInput && !/^\S+@\S+\.\S+$/.test(email.trim())) {
      setEmailError('Please enter a valid email address');
      return;
    }
    setSubmitting(true);
    setSubmitError(null);
    setPaymentUrl(null);
    try {
      const checkoutData = {
        delivery_address_id: selectedAddress,
        cart_id: cart.id,
      };
      if (showEmailInput && email.trim()) {
        checkoutData.email = email.trim();
      }
      const response = await checkoutInit(checkoutData);
      setPaymentUrl(response.authorization_url);
      setShowEmailInput(false);
      setEmailError('');
      if (onSuccess) {
        onSuccess(response);
      }
    } catch (err) {
      // Check for backend email validation error
      if (err.response?.status === 400 && err.response.data) {
        const errorData = err.response.data;
        if (errorData.email) {
          setEmailError(errorData.email[0] || 'Email is required');
          setShowEmailInput(true);
          return;
        }
      }
      console.error('Checkout error:', err);
      setSubmitError(err.message || 'Failed to process checkout');
    } finally {
      setSubmitting(false);
    }
  };

  const handleAddressAdded = async () => {
    try {
      const newAddresses = await fetchDeliveryAddresses();
      setAddresses(newAddresses);
      setShowAddressModal(false);
      
      if (newAddresses.length > 0) {
        const defaultAddress = newAddresses.find(a => a.is_default) || newAddresses[0];
        setSelectedAddress(defaultAddress.id);
      }
    } catch (err) {
      console.error('Error refreshing addresses:', err);
      setError('Failed to refresh addresses');
    }
  };

  const modalStyle = {
    position: 'fixed',
    top: 0,
    left: 0,
    width: '100vw',
    height: '100vh',
    background: 'rgba(0, 0, 0, 0.4)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 1000
  };

  const modalContentStyle = {
    background: '#fff',
    padding: '24px',
    borderRadius: '8px',
    minWidth: '350px',
    maxWidth: '90vw',
    maxHeight: '90vh',
    overflow: 'auto'
  };

  if (loading) {
    return <div>Loading checkout...</div>;
  }

  if (error) {
    return (
      <div style={{ color: 'red', padding: '16px' }}>
        <h3>Error</h3>
        <p>{error}</p>
        <button onClick={() => window.location.reload()}>
          Retry
        </button>
      </div>
    );
  }

  if (!cart || !cart.items || cart.items.length === 0) {
    return (
      <div style={{ textAlign: 'center', padding: '32px' }}>
        <h3>Your cart is empty</h3>
        <p>Add some items to your cart before checking out.</p>
      </div>
    );
  }

  return (
    <>
      {showAddressModal && (
        <div style={modalStyle}>
          <div style={modalContentStyle}>
            <h3>Add a Delivery Address to Continue</h3>
            <DeliveryAddresses 
              onSelectAddress={() => {}} 
              onAddressAdded={handleAddressAdded} 
            />
            <button 
              onClick={() => setShowAddressModal(false)} 
              style={{ marginTop: '12px' }}
            >
              Close
            </button>
          </div>
        </div>
      )}
      
      <div style={{ maxWidth: '500px', margin: '0 auto', padding: '16px' }}>
        <h2>Checkout</h2>
        
        <form onSubmit={handleCheckout}>
          <div style={{ marginBottom: '16px' }}>
            <label htmlFor="delivery-address">Delivery Address:</label>
            <select
              id="delivery-address"
              value={selectedAddress}
              onChange={(e) => setSelectedAddress(e.target.value)}
              required
              style={{ 
                width: '100%', 
                padding: '8px', 
                marginTop: '4px',
                borderRadius: '4px',
                border: '1px solid #ccc'
              }}
            >
              <option value="">Select an address</option>
              {addresses.map((addr) => (
                <option key={addr.id} value={addr.id}>
                  {addr.address}, {addr.city} {addr.region && `(${addr.region})`}
                </option>
              ))}
            </select>
          </div>

          {showEmailInput && (
            <div style={{ marginBottom: '16px' }}>
              <label htmlFor="checkout-email">Email required for payment processing:</label>
              <input
                id="checkout-email"
                type="email"
                value={email}
                  onChange={e => {
                    setEmail(e.target.value);
                    if (!/^\S+@\S+\.\S+$/.test(e.target.value.trim())) {
                      setEmailError('Please enter a valid email address.');
                    } else {
                      setEmailError('');
                    }
                  }}
                placeholder="Enter your email"
                style={{
                  width: '100%',
                  padding: '8px',
                  marginTop: '4px',
                  borderRadius: '4px',
                  border: '1px solid #ccc'
                }}
                required
                  aria-invalid={!!emailError}
                  aria-describedby="checkout-email-error"
              />
                {emailError && (
                  <div id="checkout-email-error" style={{ color: 'red', marginTop: 4 }}>{emailError}</div>
                )}
              <button
                type="submit"
                disabled={submitting || !/^\S+@\S+\.\S+$/.test(email.trim())}
                style={{
                  marginTop: 8,
                  width: '100%',
                  padding: '10px',
                  backgroundColor: submitting || !/^\S+@\S+\.\S+$/.test(email.trim()) ? '#ccc' : '#007bff',
                  color: 'white',
                  border: 'none',
                  borderRadius: '4px',
                  cursor: submitting || !/^\S+@\S+\.\S+$/.test(email.trim()) ? 'not-allowed' : 'pointer',
                  fontSize: '16px'
                }}
              >
                {submitting ? 'Processing...' : 'Retry Checkout'}
              </button>
            </div>
          )}

          <div style={{ marginBottom: '16px' }}>
            <button
              type="button"
              onClick={() => setShowAddressModal(true)}
              style={{
                padding: '8px 16px',
                backgroundColor: '#f5f5f5',
                border: '1px solid #ccc',
                borderRadius: '4px',
                cursor: 'pointer'
              }}
            >
              Add New Address
            </button>
          </div>
          
          <div style={{ 
            marginBottom: '16px', 
            padding: '16px', 
            backgroundColor: '#f9f9f9',
            borderRadius: '4px'
          }}>
            <strong>Total:₵{cart.total?.toLocaleString() || '0'}</strong>
          </div>
          
          {!showEmailInput && (
            <button 
              type="submit" 
              disabled={submitting || showAddressModal || !selectedAddress}
              style={{ 
                width: '100%',
                padding: '12px',
                backgroundColor: submitting || !selectedAddress ? '#ccc' : '#007bff',
                color: 'white',
                border: 'none',
                borderRadius: '4px',
                cursor: submitting || !selectedAddress ? 'not-allowed' : 'pointer',
                fontSize: '16px'
              }}
            >
              {submitting ? 'Processing...' : 'Proceed to Payment'}
            </button>
          )}
          
          {submitError && (
            <div style={{ 
              color: 'red', 
              marginTop: '8px',
              padding: '8px',
              backgroundColor: '#ffe6e6',
              borderRadius: '4px'
            }}>
              {submitError}
            </div>
          )}
        </form>
        
        {paymentUrl && (
          <div style={{ 
            marginTop: '24px',
            padding: '16px',
            backgroundColor: '#e6ffe6',
            borderRadius: '4px',
            textAlign: 'center'
          }}>
            <p>Payment link ready!</p>
            <a 
              href={paymentUrl} 
              target="_blank" 
              rel="noopener noreferrer"
              style={{
                display: 'inline-block',
                padding: '12px 24px',
                backgroundColor: '#28a745',
                color: 'white',
                textDecoration: 'none',
                borderRadius: '4px',
                fontWeight: 'bold'
              }}
            >
              Complete Payment
            </a>
          </div>
        )}
      </div>
    </>
  );
}