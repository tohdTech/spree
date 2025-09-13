import React, { useEffect, useState } from "react";
import { fetchCategories, addToCart } from "../endpoints/Services";
import { useNavigate } from "react-router-dom";

export default function ProductList() {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [addingId, setAddingId] = useState(null);
  const [addError, setAddError] = useState(null);
  const [addedId, setAddedId] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    setLoading(true);
    fetchCategories()
      .then((categoriesData) => {
        const visible = (categoriesData || [])
          .filter(
            (cat) => Array.isArray(cat.products) && cat.products.length > 0
          )
          .sort((a, b) => a.name.localeCompare(b.name));
        setCategories(visible);
      })
      .catch((err) => setError(err.message || "Failed to load categories"))
      .finally(() => setLoading(false));
  }, []);

  const handleRetry = () => {
    setError(null);
    setLoading(true);
    fetchCategories()
      .then((categoriesData) => {
        const visible = (categoriesData || [])
          .filter(
            (cat) => Array.isArray(cat.products) && cat.products.length > 0
          )
          .sort((a, b) => a.name.localeCompare(b.name));
        setCategories(visible);
      })
      .catch((err) => setError(err.message || "Failed to load categories"))
      .finally(() => setLoading(false));
  };

  const handleCardClick = (id) => {
    navigate(`/products/${id}`);
  };

  const handleAddToCart = async (e, id) => {
    e.stopPropagation();
    setAddingId(id);
    setAddError(null);
    setAddedId(null);
    try {
      await addToCart(id, 1);
      setAddedId(id);
      setTimeout(() => navigate("/cart"), 700);
    } catch (err) {
      setAddError(err.message);
    } finally {
      setAddingId(null);
    }
  };

  if (loading) return <div>Loading products...</div>;
  if (error)
    return (
      <div className="text-red-600">
        <div>Error: {error}</div>
        <button
          onClick={handleRetry}
          className="mt-2 px-3 py-1 bg-gray-800 text-white rounded-md"
        >
          Retry
        </button>
      </div>
    );

  const productsByCategory = categories;

  return (
    <div className="p-4">
      {/* <h2 className="text-2xl font-bold mb-6">Products</h2> */}
      {productsByCategory.length === 0 ? (
        <div>No products available right now.</div>
      ) : (
        productsByCategory.map((category) => (
          <div key={category.id} className="mb-10">
            <h3 className="text-xl font-semibold mb-4">{category.name}</h3>

            {/* Horizontal Scroll Slider */}
            <div className="flex gap-4 overflow-x-auto pb-2 scrollbar-thin scrollbar-thumb-gray-300 scroll-smooth snap-x">
              {category.products.map((product) => (
                <div
                  key={product.id}
                  onClick={() => handleCardClick(product.id)}
                  tabIndex={0}
                  onKeyDown={(e) =>
                    e.key === "Enter" && handleCardClick(product.id)
                  }
                  className="flex-none w-56 min-h-[320px] bg-white border border-gray-200 rounded-xl shadow hover:shadow-md transition-shadow cursor-pointer p-4 flex flex-col justify-between snap-start"
                >
                  {product.image ? (
                    <img
                      loading="lazy"
                      src={product.image}
                      alt={product.name}
                      className="w-full h-36 object-cover rounded-md"
                    />
                  ) : (
                    <div className="w-full h-36 bg-gray-100 flex items-center justify-center rounded-md text-gray-400">
                      No image
                    </div>
                  )}
                  <h4 className="mt-3 mb-1 text-base font-medium">
                    {product.name}
                  </h4>
                  <p className="font-semibold text-gray-800">
                    ₵{product.price ?? "—"}
                  </p>
                  <button
                    onClick={(e) => handleAddToCart(e, product.id)}
                    disabled={addingId === product.id}
                    className="mt-2 py-2 w-full bg-black text-white rounded-md font-medium hover:bg-gray-900 disabled:opacity-50"
                  >
                    {addingId === product.id ? "Adding..." : "Add to Cart"}
                  </button>
                  {addedId === product.id && (
                    <span className="text-green-600 text-sm mt-1">Added!</span>
                  )}
                  {addError && (
                    <div className="text-red-600 text-sm mt-1">{addError}</div>
                  )}
                </div>
              ))}
            </div>
          </div>
        ))
      )}
    </div>
  );
}
