import React, { useState, useEffect } from "react";
import { FaPlus, FaEdit, FaTrash } from "react-icons/fa";
import { adminFetchShippingZones, adminCreateShippingZone, adminUpdateShippingZone, adminDeleteShippingZone } from '../endpoints/adminServices';

export default function AdminAddresses() {
  const [zones, setZones] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editingZone, setEditingZone] = useState(null);
  const [formData, setFormData] = useState({
    name: "",
    countries: [],
    shippingRates: [
  { name: "", price: "", minWeight: "", maxWeight: "" }
    ]
  });

  useEffect(() => {
    loadZones();
  }, []);

  const loadZones = async () => {
    try {
      const data = await adminFetchShippingZones();
      setZones(data);
    } catch (error) {
      console.error('Error loading shipping zones:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editingZone) {
        await adminUpdateShippingZone(editingZone.id, formData);
      } else {
        await adminCreateShippingZone(formData);
      }
      await loadZones();
      setShowModal(false);
      resetForm();
    } catch (error) {
      console.error('Error saving shipping zone:', error);
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this shipping zone?')) {
      try {
        await adminDeleteShippingZone(id);
        await loadZones();
      } catch (error) {
        console.error('Error deleting shipping zone:', error);
      }
    }
  };

  const resetForm = () => {
    setEditingZone(null);
    setFormData({
      name: "",
      countries: [],
      shippingRates: [
  { name: "", price: "", minWeight: "", maxWeight: "" }
      ]
    });
  };

  const addShippingRate = () => {
    setFormData({
      ...formData,
      shippingRates: [
        ...formData.shippingRates,
  { name: "", price: "", minWeight: "", maxWeight: "" }
      ]
    });
  };

  const removeShippingRate = (index) => {
    setFormData({
      ...formData,
      shippingRates: formData.shippingRates.filter((_, i) => i !== index)
    });
  };

  const updateShippingRate = (index, field, value) => {
    const updatedRates = [...formData.shippingRates];
    updatedRates[index] = {
      ...updatedRates[index],
      [field]: value
    };
    setFormData({
      ...formData,
      shippingRates: updatedRates
    });
  };

  const ShippingZoneModal = () => (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white p-6 rounded-lg w-full max-w-2xl max-h-[90vh] overflow-y-auto">
        <h2 className="text-2xl font-semibold mb-4">
          {editingZone ? 'Edit Shipping Zone' : 'Add New Shipping Zone'}
        </h2>
        <form onSubmit={handleSubmit}>
          <div className="space-y-6">
            <div>
              <label className="block text-sm font-medium mb-1">Zone Name</label>
              <input
                type="text"
                className="w-full p-2 border rounded"
                value={formData.name}
                onChange={(e) => setFormData({...formData, name: e.target.value})}
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium mb-1">Countries</label>
              <select
                multiple
                className="w-full p-2 border rounded h-32"
                value={formData.countries}
                onChange={(e) => setFormData({
                  ...formData,
                  countries: Array.from(e.target.selectedOptions, option => option.value)
                })}
                required
              >
                {/* TODO: Replace with dynamic country list from backend if available */}
              </select>
              <p className="text-sm text-gray-500 mt-1">Hold Ctrl/Cmd to select multiple countries</p>
            </div>

            <div>
              <div className="flex justify-between items-center mb-2">
                <label className="block text-sm font-medium">Shipping Rates</label>
                <button
                  type="button"
                  onClick={addShippingRate}
                  className="text-blue-500 hover:text-blue-700"
                >
                  <FaPlus /> Add Rate
                </button>
              </div>
              {formData.shippingRates.map((rate, index) => (
                <div key={index} className="border p-4 rounded mb-4">
                  <div className="flex justify-end mb-2">
                    <button
                      type="button"
                      onClick={() => removeShippingRate(index)}
                      className="text-red-500 hover:text-red-700"
                    >
                      <FaTrash />
                    </button>
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium mb-1">Rate Name</label>
                      <input
                        type="text"
                        className="w-full p-2 border rounded"
                        value={rate.name}
                        onChange={(e) => updateShippingRate(index, 'name', e.target.value)}
                        required
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium mb-1">Price</label>
                      <input
                        type="number"
                        step="0.01"
                        className="w-full p-2 border rounded"
                        value={rate.price}
                        onChange={(e) => updateShippingRate(index, 'price', e.target.value)}
                        required
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium mb-1">Min Weight (kg)</label>
                      <input
                        type="number"
                        step="0.1"
                        className="w-full p-2 border rounded"
                        value={rate.minWeight}
                        onChange={(e) => updateShippingRate(index, 'minWeight', e.target.value)}
                        required
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium mb-1">Max Weight (kg)</label>
                      <input
                        type="number"
                        step="0.1"
                        className="w-full p-2 border rounded"
                        value={rate.maxWeight}
                        onChange={(e) => updateShippingRate(index, 'maxWeight', e.target.value)}
                        required
                      />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
          <div className="mt-6 flex justify-end space-x-4">
            <button
              type="button"
              onClick={() => {
                setShowModal(false);
                resetForm();
              }}
              className="px-4 py-2 text-gray-600 hover:text-gray-800"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600"
            >
              {editingZone ? 'Update Zone' : 'Add Zone'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );

  if (loading) {
    return <div className="p-6">Loading...</div>;
  }

  return (
    <div className="p-6">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-semibold">Shipping Zones</h1>
        <button
          onClick={() => {
            resetForm();
            setShowModal(true);
          }}
          className="bg-blue-500 text-white px-4 py-2 rounded-lg flex items-center"
        >
          <FaPlus className="mr-2" /> Add Zone
        </button>
      </div>

      <div className="grid grid-cols-1 gap-6">
        {zones.map((zone) => (
          <div key={zone.id} className="bg-white rounded-lg shadow-md overflow-hidden">
            <div className="p-6">
              <div className="flex justify-between items-start mb-4">
                <div>
                  <h2 className="text-xl font-semibold">{zone.name}</h2>
                  <div className="mt-2 flex flex-wrap gap-2">
                    {zone.countries.map((country, index) => (
                      <span
                        key={index}
                        className="px-2 py-1 bg-gray-100 text-gray-600 rounded text-sm"
                      >
                        {country}
                      </span>
                    ))}
                  </div>
                </div>
                <div className="flex space-x-2">
                  <button
                    onClick={() => {
                      setEditingZone(zone);
                      setFormData({
                        name: zone.name,
                        countries: zone.countries,
                        shippingRates: zone.shippingRates
                      });
                      setShowModal(true);
                    }}
                    className="text-blue-500 hover:text-blue-700"
                  >
                    <FaEdit />
                  </button>
                  <button
                    onClick={() => handleDelete(zone.id)}
                    className="text-red-500 hover:text-red-700"
                  >
                    <FaTrash />
                  </button>
                </div>
              </div>

              <div className="mt-4">
                <h3 className="text-lg font-medium mb-2">Shipping Rates</h3>
                <div className="overflow-x-auto">
                  <table className="min-w-full">
                    <thead>
                      <tr className="bg-gray-50">
                        <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">Name</th>
                        <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">Price</th>
                        <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">Weight Range</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-200">
                      {zone.shippingRates.map((rate) => (
                        <tr key={rate.id}>
                          <td className="px-4 py-2 text-sm">{rate.name}</td>
                          <td className="px-4 py-2 text-sm">${rate.price.toFixed(2)}</td>
                          <td className="px-4 py-2 text-sm">
                            {rate.minWeight}kg - {rate.maxWeight}kg
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>

      {showModal && <ShippingZoneModal />}
    </div>
  );
}
