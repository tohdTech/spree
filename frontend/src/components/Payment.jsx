import React, { useEffect, useState } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { verifyPayment } from '../endpoints/Services';

export default function Payment() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const reference = searchParams.get('ref') || searchParams.get('reference');
  const [status, setStatus] = useState('pending'); // 'pending', 'success', 'failed'
  const [message, setMessage] = useState('Verifying payment...');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!reference) {
      setStatus('failed');
      setMessage('No payment reference provided.');
      setLoading(false);
      return;
    }
    // Call backend to verify payment
    const verify = async () => {
      setLoading(true);
      try {
        const result = await verifyPayment(reference);
        if (result.status === 'success') {
          setStatus('success');
          setMessage('Payment successful! Thank you for your order.');
        } else {
          setStatus('failed');
          setMessage(result.message || 'Payment verification failed.');
        }
      } catch (err) {
        setStatus('failed');
        setMessage(err.message || 'Payment verification failed.');
      } finally {
        setLoading(false);
      }
    };
    verify();
  }, [reference]);

  return (
    <div style={{ maxWidth: 500, margin: '0 auto', padding: 32, textAlign: 'center' }}>
      <h2>Payment Status</h2>
      {loading ? (
        <p>Verifying payment...</p>
      ) : (
        <>
          <p style={{ color: status === 'success' ? 'green' : 'red', fontWeight: 'bold' }}>{message}</p>
          {status === 'success' && (
            <button onClick={() => navigate('/orders')} style={{ marginTop: 16 }}>
              View My Orders
            </button>
          )}
          {status === 'failed' && (
            <button onClick={() => navigate('/cart')} style={{ marginTop: 16 }}>
              Back to Cart
            </button>
          )}
        </>
      )}
    </div>
  );
}
