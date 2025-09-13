import React, { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { fetchCategories, addToCart } from "../endpoints/Services";

export default function ProductDetail() {
  const { id } = useParams();
  const [categories, setCategories] = useState([]);
  const [product, setProduct] = useState(null);
  const [related, setRelated] = useState([]);
  const navigate = useNavigate();

  useEffect(() => {
    fetchCategories().then((cats) => {
      setCategories(cats);
      const foundCat = cats.find((c) =>
        c.products.some((p) => String(p.id) === id)
      );
      if (foundCat) {
        const prod = foundCat.products.find((p) => String(p.id) === id);
        setProduct(prod);
        setRelated(foundCat.products.filter((p) => p.id !== prod.id));
      }
    });
  }, [id]);

  if (!product) return <div className="p-8">Loading...</div>;

  return (
    <div className="p-6 md:p-10 bg-gray-50 min-h-screen">
      {/* Product Detail */}
      <div className="bg-white shadow rounded-2xl p-6 mb-10">
        <img
          src={product.image}
          alt={product.name}
          className="w-full h-72 object-cover rounded-lg mb-6"
        />
        <h2 className="text-2xl font-bold mb-2">{product.name}</h2>
        <p className="text-lg font-semibold text-gray-800 mb-4">
          ₵{product.price}
        </p>
        <p className="text-gray-600 mb-6">{product.description}</p>
        <button className="px-4 py-2 bg-black text-white rounded-lg hover:bg-gray-900">
          Add to Cart
        </button>
      </div>

      {/* Related Products Slider */}
      {related.length > 0 && (
        <div>
          <h3 className="text-xl font-semibold mb-4">
            More from this category
          </h3>
          <div className="flex gap-4 overflow-x-auto pb-3 scrollbar-thin scrollbar-thumb-gray-300 scroll-smooth snap-x">
            {related.map((item) => (
              <div
                key={item.id}
                onClick={() => navigate(`/products/${item.id}`)}
                className="flex-none w-56 bg-white border border-gray-200 rounded-2xl shadow hover:shadow-md transition cursor-pointer p-4 snap-start"
              >
                {item.image ? (
                  <img
                    src={item.image}
                    alt={item.name}
                    className="w-full h-36 object-cover rounded-lg"
                  />
                ) : (
                  <div className="w-full h-36 bg-gray-100 flex items-center justify-center rounded-lg text-gray-400">
                    No image
                  </div>
                )}
                <h4 className="mt-2 font-medium">{item.name}</h4>
                <p className="text-gray-700 font-semibold">
                  ₵{item.price ?? "—"}
                </p>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
