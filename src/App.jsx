
import React, { useState } from "react";
import "./App.css";

const startingProducts = [
  { id: 1, name: "Laptop", category: "Electronics", price: 45000, stock: 10 },
  { id: 2, name: "Wireless Mouse", category: "Accessories", price: 500, stock: 25 },
  { id: 3, name: "Keyboard", category: "Accessories", price: 1500, stock: 8 },
  { id: 4, name: "Monitor", category: "Electronics", price: 12000, stock: 4 },
  { id: 5, name: "Notebook", category: "Stationery", price: 80, stock: 50 }
];

function App() {
  const [page, setPage] = useState("Dashboard");
  const [products, setProducts] = useState(startingProducts);
  const [search, setSearch] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);

  const emptyForm = {
    name: "",
    category: "Electronics",
    price: "",
    stock: ""
  };

  const [form, setForm] = useState(emptyForm);

  const totalStock = products.reduce((sum, p) => sum + p.stock, 0);
  const inventoryValue = products.reduce(
    (sum, p) => sum + p.price * p.stock, 0
  );
  const lowStock = products.filter(p => p.stock <= 5).length;

  const filteredProducts = products.filter(p =>
    p.name.toLowerCase().includes(search.toLowerCase()) ||
    p.category.toLowerCase().includes(search.toLowerCase())
  );

  const money = amount =>
    "₹" + amount.toLocaleString("en-IN");

  function openAdd() {
    setEditingId(null);
    setForm(emptyForm);
    setShowForm(true);
  }

  function openEdit(product) {
    setEditingId(product.id);
    setForm({
      name: product.name,
      category: product.category,
      price: String(product.price),
      stock: String(product.stock)
    });
    setShowForm(true);
  }

  function saveProduct(e) {
    e.preventDefault();

    const name = form.name.trim();
    const price = Number(form.price);
    const stock = Number(form.stock);

    if (!name || form.price === "" || form.stock === "" ||
        !Number.isFinite(price) || !Number.isInteger(stock) ||
        price < 0 || stock < 0) {
      alert("Please enter valid product details.");
      return;
    }

    const product = {
      name,
      category: form.category,
      price,
      stock
    };

    if (editingId !== null) {
      setProducts(old =>
        old.map(p => p.id === editingId ? { ...p, ...product } : p)
      );
    } else {
      setProducts(old => [
        ...old,
        { id: Date.now(), ...product }
      ]);
    }

    setShowForm(false);
    setForm(emptyForm);
    setEditingId(null);
  }

  function deleteProduct(id) {
    if (window.confirm("Delete this product?")) {
      setProducts(old => old.filter(p => p.id !== id));
    }
  }

  function menuItem(name, icon) {
    return (
      <button
        key={name}
        className={`nav-item ${page === name ? "selected" : ""}`}
        onClick={() => setPage(name)}
      >
        <span>{icon}</span>
        {name}
      </button>
    );
  }

  return (
    <div className="app-layout">
      <aside className="sidebar">
        <div className="brand">
          <span className="brand-icon">📦</span>
          <span>StockFlow</span>
        </div>

        <p className="side-label">MAIN MENU</p>

        <nav className="navigation">
          {menuItem("Dashboard", "▦")}
          {menuItem("Products", "▣")}
          {menuItem("Sales & Billing", "🛒")}
          {menuItem("Customers", "♙")}
          {menuItem("Reports", "▥")}
          {menuItem("Settings", "⚙")}
        </nav>

        <div className="sidebar-bottom">
          <div className="profile-avatar">A</div>
          <div>
            <strong>Administrator</strong>
            <small>Store Manager</small>
          </div>
        </div>
      </aside>

      <main className="main-content">
        <header className="topbar">
          <div>
            <h1>{page}</h1>
            <p>Digital Inventory & Sales Management System</p>
          </div>
          <div className="top-actions">
            <span className="notification">♧</span>
            <span className="profile-avatar">A</span>
          </div>
        </header>

        {page === "Dashboard" && (
          <>
            <div className="welcome-banner">
              <div>
                <h2>Welcome to StockFlow 👋</h2>
                <p>Here's what's happening with your store today.</p>
              </div>
              <span className="banner-icon">📊</span>
            </div>

            <section className="stats-grid">
              <div className="stat-card">
                <div className="stat-icon blue">▣</div>
                <p>Total Products</p>
                <h2>{products.length}</h2>
                <small>Products in inventory</small>
              </div>

              <div className="stat-card">
                <div className="stat-icon green">₹</div>
                <p>Inventory Value</p>
                <h2>{money(inventoryValue)}</h2>
                <small>Total value of available stock</small>
              </div>

              <div className="stat-card">
                <div className="stat-icon purple">▤</div>
                <p>Total Stock Units</p>
                <h2>{totalStock}</h2>
                <small>Units currently available</small>
              </div>

              <div className="stat-card">
                <div className="stat-icon orange">⚠</div>
                <p>Low Stock Items</p>
                <h2>{lowStock}</h2>
                <small>Products needing restocking</small>
              </div>
            </section>

            <section className="dashboard-grid">
              <div className="content-card">
                <div className="section-heading">
                  <div>
                    <h3>Recent Sales</h3>
                    <p>Sample transaction records</p>
                  </div>
                  <span className="view-label">Overview</span>
                </div>

                <div className="table-wrap">
                  <table>
                    <thead>
                      <tr>
                        <th>Product</th>
                        <th>Quantity</th>
                        <th>Amount</th>
                        <th>Status</th>
                      </tr>
                    </thead>
                    <tbody>
                      <tr>
                        <td>Laptop</td>
                        <td>2</td>
                        <td>₹90,000</td>
                        <td><span className="status completed">Completed</span></td>
                      </tr>
                      <tr>
                        <td>Wireless Mouse</td>
                        <td>5</td>
                        <td>₹2,500</td>
                        <td><span className="status completed">Completed</span></td>
                      </tr>
                      <tr>
                        <td>Keyboard</td>
                        <td>3</td>
                        <td>₹4,500</td>
                        <td><span className="status pending">Pending</span></td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              </div>

              <div className="content-card">
                <div className="section-heading">
                  <div>
                    <h3>Inventory Overview</h3>
                    <p>Stock distribution by category</p>
                  </div>
                </div>

                {["Electronics", "Accessories", "Stationery"].map((category, i) => {
                  const count = products.filter(p => p.category === category).length;
                  const percent = products.length
                    ? Math.round(count / products.length * 100)
                    : 0;

                  return (
                    <div className="category-row" key={category}>
                      <div className="category-info">
                        <span>{category}</span>
                        <strong>{percent}%</strong>
                      </div>
                      <div className="progress-track">
                        <div
                          className={`progress-fill fill-${i}`}
                          style={{ width: `${percent}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>

            <div className="quick-actions">
              <button className="primary-button" onClick={() => setPage("Products")}>
                Manage Products →
              </button>
              <button className="secondary-button" onClick={openAdd}>
                + Add New Product
              </button>
            </div>
          </>
        )}

        {page === "Products" && (
          <>
            <section className="stats-grid product-stats">
              <div className="stat-card">
                <p>Total Products</p>
                <h2>{products.length}</h2>
              </div>
              <div className="stat-card">
                <p>Inventory Value</p>
                <h2>{money(inventoryValue)}</h2>
              </div>
              <div className="stat-card">
                <p>Low Stock Items</p>
                <h2>{lowStock}</h2>
              </div>
            </section>

            <section className="content-card product-card">
              <div className="section-heading product-heading">
                <div>
                  <h3>All Products</h3>
                  <p>View and manage your inventory</p>
                </div>
                <button className="primary-button" onClick={openAdd}>
                  + Add Product
                </button>
              </div>

              <input
                className="search-input"
                placeholder="Search by product or category..."
                value={search}
                onChange={e => setSearch(e.target.value)}
              />

              <div className="table-wrap">
                <table>
                  <thead>
                    <tr>
                      <th>ID</th>
                      <th>Product</th>
                      <th>Category</th>
                      <th>Price</th>
                      <th>Stock</th>
                      <th>Status</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredProducts.map(p => (
                      <tr key={p.id}>
                        <td>#{p.id}</td>
                        <td><strong>{p.name}</strong></td>
                        <td>{p.category}</td>
                        <td>{money(p.price)}</td>
                        <td>{p.stock}</td>
                        <td>
                          <span className={`status ${p.stock <= 5 ? "pending" : "completed"}`}>
                            {p.stock <= 5 ? "Low Stock" : "Available"}
                          </span>
                        </td>
                        <td>
                          <button className="edit-button" onClick={() => openEdit(p)}>
                            Edit
                          </button>
                          <button className="delete-button" onClick={() => deleteProduct(p.id)}>
                            Delete
                          </button>
                        </td>
                      </tr>
                    ))}
                    {filteredProducts.length === 0 && (
                      <tr><td colSpan="7">No products found.</td></tr>
                    )}
                  </tbody>
                </table>
              </div>
            </section>
          </>
        )}

        {page !== "Dashboard" && page !== "Products" && (
          <section className="content-card coming-soon">
            <div className="coming-icon">🚀</div>
            <h2>{page}</h2>
            <p>This module will be implemented in the next development phase.</p>
            <button className="primary-button" onClick={() => setPage("Dashboard")}>
              Back to Dashboard
            </button>
          </section>
        )}

        <footer className="footer">
          © 2026 StockFlow | Digital Inventory & Sales Management System
        </footer>
      </main>

      {showForm && (
        <div className="modal-backdrop">
          <form className="product-modal" onSubmit={saveProduct}>
            <div className="modal-heading">
              <h2>{editingId ? "Edit Product" : "Add New Product"}</h2>
              <button type="button" className="close-button"
                onClick={() => setShowForm(false)}>×</button>
            </div>

            <label>Product Name</label>
            <input required value={form.name}
              onChange={e => setForm({ ...form, name: e.target.value })}
              placeholder="Enter product name" />

            <label>Category</label>
            <select value={form.category}
              onChange={e => setForm({ ...form, category: e.target.value })}>
              <option>Electronics</option>
              <option>Accessories</option>
              <option>Stationery</option>
              <option>Clothing</option>
              <option>Other</option>
            </select>

            <label>Price (₹)</label>
            <input required type="number" min="0" step="0.01"
              value={form.price}
              onChange={e => setForm({ ...form, price: e.target.value })}
              placeholder="Enter price" />

            <label>Stock Quantity</label>
            <input required type="number" min="0" step="1"
              value={form.stock}
              onChange={e => setForm({ ...form, stock: e.target.value })}
              placeholder="Enter stock quantity" />

            <button className="primary-button save-button" type="submit">
              {editingId ? "Update Product" : "Save Product"}
            </button>
          </form>
        </div>
      )}
    </div>
  );
}

export default App;