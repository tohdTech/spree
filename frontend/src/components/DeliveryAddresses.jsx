import React, { useEffect, useState } from 'react';
import { fetchDeliveryAddresses, createDeliveryAddress } from '../endpoints/Services';

export default function DeliveryAddresses({ onSelectAddress }) {
  const [addresses, setAddresses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [form, setForm] = useState({ address: '', city: '', region: '', district: '', telephone: '', landmark: '', is_default: false });
    const [fieldErrors, setFieldErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState(null);

  const loadAddresses = () => {
    setLoading(true);
    fetchDeliveryAddresses()
      .then(setAddresses)
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadAddresses();
  }, []);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setForm((prev) => ({ ...prev, [name]: type === 'checkbox' ? checked : value }));
    setFieldErrors((prev) => ({ ...prev, [name]: '' }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setSubmitError(null);
    // Simple validation
    let newErrors = {};
    if (!form.address.trim()) newErrors.address = 'Address is required.';
    if (!form.city.trim()) newErrors.city = 'City is required.';
    if (!form.telephone.trim()) newErrors.telephone = 'Telephone is required.';
    setFieldErrors(newErrors);
    if (Object.keys(newErrors).length > 0) { setSubmitting(false); return; }
    try {
      await createDeliveryAddress(form);
      setForm({ address: '', city: '', region: '', district: '', telephone: '', landmark: '', is_default: false });
      loadAddresses();
    } catch (err) {
      setSubmitError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return <div>Loading addresses...</div>;
  if (error) return <div style={{ color: 'red' }}>Error: {error}</div>;

  return (
    <div style={{ maxWidth: 500, margin: '0 auto' }}>
      <h2>Delivery Addresses</h2>
      <ul>
        {addresses.map((addr) => (
          <li key={addr.id} style={{ marginBottom: 8 }}>
            <span>{addr.address}, {addr.city} {addr.region && `(${addr.region})`} {addr.is_default && <strong> (Default)</strong>}</span>
            {onSelectAddress && (
              <button style={{ marginLeft: 8 }} onClick={() => onSelectAddress(addr.id)}>
                Deliver Here
              </button>
            )}
          </li>
        ))}
      </ul>
      <h3>Add New Address</h3>
      <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          <input name="address" placeholder="Address" value={form.address} onChange={handleChange} required aria-invalid={!!fieldErrors.address} aria-describedby="address-error" />
          {fieldErrors.address && <span id="address-error" style={{ color: 'red', fontSize: '12px' }}>{fieldErrors.address}</span>}
          <input name="city" placeholder="City" value={form.city} onChange={handleChange} required aria-invalid={!!fieldErrors.city} aria-describedby="city-error" />
          {fieldErrors.city && <span id="city-error" style={{ color: 'red', fontSize: '12px' }}>{fieldErrors.city}</span>}
          <input name="region" placeholder="Region" value={form.region} onChange={handleChange} />
          <input name="district" placeholder="District" value={form.district} onChange={handleChange} />
          <input name="telephone" placeholder="Telephone" value={form.telephone} onChange={handleChange} required aria-invalid={!!fieldErrors.telephone} aria-describedby="telephone-error" />
          {fieldErrors.telephone && <span id="telephone-error" style={{ color: 'red', fontSize: '12px' }}>{fieldErrors.telephone}</span>}
          <input name="landmark" placeholder="Landmark" value={form.landmark} onChange={handleChange} />
          <label>
            <input type="checkbox" name="is_default" checked={form.is_default} onChange={handleChange} /> Set as default
          </label>
          <button type="submit" disabled={submitting}>{submitting ? 'Saving...' : 'Add Address'}</button>
          {submitError && <div style={{ color: 'red' }}>{submitError}</div>}
        </form>
    </div>
  );
}
