import { useEffect, useMemo, useState } from "react";
import api from "../api/axios";

const FALLBACK_IMAGE =
  "https://via.placeholder.com/400x220?text=No+Product+Image";

export default function Products() {
  const [products, setProducts] = useState([]);
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All");

  const fetchProducts = async () => {
    try {
      const res = await api.get("/products/");
      setProducts(res.data);
    } catch (err) {
      alert("Failed to fetch products");
    }
  };

  const addToCart = async (productId) => {
    const user = JSON.parse(localStorage.getItem("user"));
    if (!user) {
      alert("Please login first");
      return;
    }

    try {
      await api.post("/cart/add", {
        user_id: user.id,
        product_id: productId,
        quantity: 1,
      });
      alert("Added to cart");
    } catch (err) {
      alert(err.response?.data?.detail || "Failed to add to cart");
    }
  };

  useEffect(() => {
    fetchProducts();
  }, []);

  const categories = useMemo(() => {
    const list = products.map((p) => p.category).filter(Boolean);
    return ["All", ...new Set(list)];
  }, [products]);

  const filteredProducts = useMemo(() => {
    return products.filter((product) => {
      const matchSearch =
        product.name.toLowerCase().includes(search.toLowerCase()) ||
        (product.description || "").toLowerCase().includes(search.toLowerCase());

      const matchCategory = category === "All" || product.category === category;

      return matchSearch && matchCategory;
    });
  }, [products, search, category]);

  return (
    <div className="page-container">
      <div className="top-info">
        <div>
          <h2 className="page-title">Products</h2>
          <p className="page-subtitle">
            Explore available products and add them to your cart.
          </p>
        </div>
      </div>

      <div className="card">
        <div className="filters-bar">
          <input
            className="form-input"
            placeholder="Search products..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />

          <select
            className="form-select"
            value={category}
            onChange={(e) => setCategory(e.target.value)}
          >
            {categories.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>

          <button
            className="btn btn-light"
            onClick={() => {
              setSearch("");
              setCategory("All");
            }}
          >
            Clear Filters
          </button>
        </div>
      </div>

      <div className="grid">
        {filteredProducts.map((product) => (
          <div key={product.id} className="card product-card">
            <img
              className="product-image"
              src={
                product.image_url && product.image_url.trim()
                  ? product.image_url
                  : FALLBACK_IMAGE
              }
              alt={product.name}
              onError={(e) => {
                e.currentTarget.src = FALLBACK_IMAGE;
              }}
            />

            <h3>{product.name}</h3>
            <p className="product-meta">{product.description}</p>
            <p><strong>Price:</strong> {product.price}</p>
            <p><strong>Stock:</strong> {product.stock}</p>
            <p><strong>Category:</strong> {product.category || "N/A"}</p>

            <div className="section-actions">
              <button
                className="btn btn-success"
                onClick={() => addToCart(product.id)}
              >
                Add to Cart
              </button>
            </div>
          </div>
        ))}
      </div>

      {filteredProducts.length === 0 && (
        <p className="empty-text">No products found.</p>
      )}
    </div>
  );
}