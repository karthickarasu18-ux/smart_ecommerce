import { useEffect, useState } from "react";
import api from "../api/axios";

const initialForm = {
  name: "",
  description: "",
  price: "",
  stock: "",
  category: "",
  image_url: "",
};

export default function AdminProducts() {
  const [products, setProducts] = useState([]);
  const [form, setForm] = useState(initialForm);
  const [editingId, setEditingId] = useState(null);

  const fetchProducts = async () => {
    const res = await api.get("/products/");
    setProducts(res.data);
  };

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const resetForm = () => {
    setForm(initialForm);
    setEditingId(null);
  };

  const saveProduct = async (e) => {
    e.preventDefault();

    const payload = {
      ...form,
      price: Number(form.price),
      stock: Number(form.stock),
    };

    try {
      if (editingId) {
        await api.put(`/products/${editingId}`, payload);
        alert("Product updated successfully");
      } else {
        await api.post("/products/", payload);
        alert("Product created successfully");
      }

      resetForm();
      fetchProducts();
    } catch (err) {
      alert(err.response?.data?.detail || "Error saving product");
    }
  };

  const handleEdit = (product) => {
    setEditingId(product.id);
    setForm({
      name: product.name || "",
      description: product.description || "",
      price: product.price || "",
      stock: product.stock || "",
      category: product.category || "",
      image_url: product.image_url || "",
    });
  };

  const deleteProduct = async (id) => {
    try {
      await api.delete(`/products/${id}`);
      alert("Product deleted");
      if (editingId === id) {
        resetForm();
      }
      fetchProducts();
    } catch (err) {
      alert(err.response?.data?.detail || "Error deleting product");
    }
  };

  useEffect(() => {
    fetchProducts();
  }, []);

  return (
    <div className="page-container">
      <h2 className="page-title">Admin Product Management</h2>
      <p className="page-subtitle">Create, edit, and delete products from frontend admin panel.</p>

      <div className="two-col">
        <div className="card">
          <h3 style={{ marginBottom: "14px" }}>
            {editingId ? `Edit Product #${editingId}` : "Add Product"}
          </h3>

          <form onSubmit={saveProduct}>
            <div className="form-group">
              <label className="form-label">Name</label>
              <input className="form-input" name="name" value={form.name} onChange={handleChange} />
            </div>

            <div className="form-group">
              <label className="form-label">Description</label>
              <input className="form-input" name="description" value={form.description} onChange={handleChange} />
            </div>

            <div className="form-group">
              <label className="form-label">Price</label>
              <input className="form-input" name="price" value={form.price} onChange={handleChange} />
            </div>

            <div className="form-group">
              <label className="form-label">Stock</label>
              <input className="form-input" name="stock" value={form.stock} onChange={handleChange} />
            </div>

            <div className="form-group">
              <label className="form-label">Category</label>
              <input className="form-input" name="category" value={form.category} onChange={handleChange} />
            </div>

            <div className="form-group">
              <label className="form-label">Image URL</label>
              <input className="form-input" name="image_url" value={form.image_url} onChange={handleChange} />
            </div>

            {form.image_url && (
              <img
                className="product-image"
                src={form.image_url}
                alt="Preview"
                onError={(e) => {
                  e.currentTarget.src = "https://via.placeholder.com/400x220?text=No+Preview";
                }}
              />
            )}

            <div className="section-actions">
              <button className="btn btn-primary" type="submit">
                {editingId ? "Update Product" : "Add Product"}
              </button>

              {editingId && (
                <button className="btn btn-light" type="button" onClick={resetForm}>
                  Cancel
                </button>
              )}
            </div>
          </form>
        </div>

        <div>
          {products.map((p) => (
            <div key={p.id} className="card">
              <img
                className="product-image"
                src={p.image_url || "https://via.placeholder.com/400x220?text=No+Image"}
                alt={p.name}
                onError={(e) => {
                  e.currentTarget.src = "https://via.placeholder.com/400x220?text=No+Image";
                }}
              />
              <h3>{p.name}</h3>
              <p><strong>Price:</strong> {p.price}</p>
              <p><strong>Stock:</strong> {p.stock}</p>
              <p><strong>Category:</strong> {p.category || "N/A"}</p>

              <div className="section-actions">
                <button className="btn btn-warning" onClick={() => handleEdit(p)}>
                  Edit
                </button>
                <button className="btn btn-danger" onClick={() => deleteProduct(p.id)}>
                  Delete
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}