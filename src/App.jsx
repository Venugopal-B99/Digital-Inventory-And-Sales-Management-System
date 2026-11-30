
import React, { useState } from "react";
import "./App.css";
import Auth from "./Auth";
const emptyForm = {
  name: "",
  category: "",
  price: "",
  stock: "",
  supplier: ""
};
const startingProducts = [
  { id: 1, name: "Laptop", category: "Electronics", price: 45000, stock: 10 },
  { id: 2, name: "Wireless Mouse", category: "Accessories", price: 500, stock: 25 },
  { id: 3, name: "Keyboard", category: "Accessories", price: 1500, stock: 8 },
  { id: 4, name: "Monitor", category: "Electronics", price: 12000, stock: 4 },
  { id: 5, name: "Notebook", category: "Stationery", price: 80, stock: 50 }
];
 function App() {
  const [user, setUser] = useState(() => {
    try {
      return JSON.parse(sessionStorage.getItem("stockflow_user")) || null;
    } catch {
      return null;
    }
  });

  const [page, setPage] = useState("Dashboard");
  const [products, setProducts] = useState(startingProducts);
  const [cart, setCart] = useState([]);
  const [sales, setSales] = useState([]);
  const [customers, setCustomers] = useState([]);
  const [customerSearch, setCustomerSearch] = useState("");
  const [selectedCustomerId, setSelectedCustomerId] = useState("");
  const [saleSearch, setSaleSearch] = useState("");
  const [saleCustomer, setSaleCustomer] = useState("");
  const [salePayment, setSalePayment] = useState("Cash");
  const [search, setSearch] = useState("");
  const [showCustomerForm, setShowCustomerForm] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [businessSettings, setBusinessSettings] = useState({
  businessName: "",
  businessEmail: "",
  phone: "",
  address: ""
});

const [settingsMessage, setSettingsMessage] = useState("");

  function handleLogin(userData) {
    setUser(userData);
  }
  function saveBusinessSettings(e) {
  e.preventDefault();

  const key = `stockflow_settings_${user?.id || user?.email}`;

  localStorage.setItem(key, JSON.stringify(businessSettings));

  setSettingsMessage("Business settings saved successfully!");
}

  function handleLogout() {
    sessionStorage.removeItem("stockflow_token");
    sessionStorage.removeItem("stockflow_user");
    setUser(null);
    setPage("Dashboard");
  }

 

  const [form, setForm] = useState(emptyForm);

  const totalStock = products.reduce((sum, p) => sum + p.stock, 0);
  const inventoryValue = products.reduce(
    (sum, p) => sum + p.price * p.stock, 0
  );
  const lowStock = products.filter(p => p.stock <= 5).length;
  const cartTotal = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const totalRevenue = sales.reduce((sum, sale) => sum + sale.total, 0);
  const availableForSale = products.filter(p =>
    p.name.toLowerCase().includes(saleSearch.toLowerCase()) && p.stock > 0
  );

  function addToCart(product) {
    setCart(old => {
      const existing = old.find(item => item.id === product.id);
      if (existing) {
        if (existing.quantity >= product.stock) {
          alert("Not enough stock available.");
          return old;
        }
        return old.map(item => item.id === product.id
          ? { ...item, quantity: item.quantity + 1 } : item);
      }
      return [...old, { ...product, quantity: 1 }];
    });
  }

  function changeCartQuantity(id, value) {
    const quantity = Number(value);
    const product = products.find(p => p.id === id);
    if (!product || !Number.isInteger(quantity) || quantity < 1) return;
    if (quantity > product.stock) {
      alert("Quantity cannot be greater than available stock.");
      return;
    }
    setCart(old => old.map(item => item.id === id ? { ...item, quantity } : item));
  }

  function completeSale() {
    if (!cart.length) {
      alert("Add at least one product to the bill.");
      return;
    }
    if (cart.some(item => {
      const product = products.find(p => p.id === item.id);
      return !product || product.stock < item.quantity;
    })) {
      alert("Stock changed. Please review the cart.");
      return;
    }
    const sale = {
      id: `INV-${Date.now().toString().slice(-7)}`,
      customer: saleCustomer.trim() || "Walk-in Customer",
      payment: salePayment,
      items: cart.map(item => ({ ...item })),
      total: cartTotal,
      date: new Date().toLocaleString("en-IN"),
      createdAtISO: new Date().toISOString()
    };
    setProducts(old => old.map(product => {
      const sold = cart.find(item => item.id === product.id);
      return sold ? { ...product, stock: product.stock - sold.quantity } : product;
    }));
    setSales(old => [sale, ...old]);
    setCart([]);
    setSaleCustomer("");
    setSalePayment("Cash");
    alert(`Sale completed! Invoice ${sale.id}`);
  }

  function openCustomerForm(customer = null) {
    if (customer) {
      setEditingCustomerId(customer.id);
      setCustomerForm({ name: customer.name, phone: customer.phone, email: customer.email, address: customer.address });
    } else {
      setEditingCustomerId(null);
      setCustomerForm({ name: "", phone: "", email: "", address: "" });
    }
    setShowCustomerForm(true);
  }

  function saveCustomer(e) {
    e.preventDefault();
    const name = customerForm.name.trim();
    const phone = customerForm.phone.trim();
    if (!name || !phone) {
      alert("Customer name and phone number are required.");
      return;
    }
    const record = { ...customerForm, name, phone };
    if (editingCustomerId !== null) {
      setCustomers(old => old.map(c => c.id === editingCustomerId ? { ...c, ...record } : c));
    } else {
      setCustomers(old => [{ id: Date.now(), ...record, createdAt: new Date().toLocaleDateString("en-IN") }, ...old]);
    }
    setShowCustomerForm(false);
    setEditingCustomerId(null);
    setCustomerForm({ name: "", phone: "", email: "", address: "" });
  }

  function deleteCustomer(id) {
    if (window.confirm("Delete this customer record? Sales history will remain unchanged.")) {
      setCustomers(old => old.filter(c => c.id !== id));
      if (selectedCustomerId === id) setSelectedCustomerId(null);
    }
  }

  const lastSevenDays = Array.from({ length: 7 }, (_, index) => {
    const date = new Date();
    date.setHours(0, 0, 0, 0);
    date.setDate(date.getDate() - (6 - index));
    const key = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
    const daySales = sales.filter(sale => {
      const saleDate = sale.createdAtISO ? new Date(sale.createdAtISO) : null;
      if (!saleDate || Number.isNaN(saleDate.getTime())) return false;
      return saleDate.getFullYear() === date.getFullYear() &&
        saleDate.getMonth() === date.getMonth() &&
        saleDate.getDate() === date.getDate();
    });
    return {
      key,
      label: date.toLocaleDateString("en-IN", { weekday: "short" }),
      total: daySales.reduce((sum, sale) => sum + sale.total, 0),
      count: daySales.length
    };
  });
  const maxDailySales = Math.max(...lastSevenDays.map(day => day.total), 1);
  const bestSellingProducts = Object.values(sales.flatMap(sale => sale.items).reduce((acc, item) => {
    if (!acc[item.id]) acc[item.id] = { id: item.id, name: item.name, quantity: 0, revenue: 0 };
    acc[item.id].quantity += item.quantity;
    acc[item.id].revenue += item.price * item.quantity;
    return acc;
  }, {})).sort((a, b) => b.quantity - a.quantity).slice(0, 5);
  const paymentBreakdown = ["Cash", "UPI", "Card", "Other"].map(method => {
    const matching = sales.filter(sale => sale.payment === method);
    return { method, count: matching.length, total: matching.reduce((sum, sale) => sum + sale.total, 0) };
  }).filter(item => item.count > 0);
  const averageOrderValue = sales.length ? totalRevenue / sales.length : 0;
  const totalItemsSold = sales.reduce((sum, sale) =>
    sum + sale.items.reduce((itemSum, item) => itemSum + item.quantity, 0), 0);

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
  if (!user) {
  return <Auth onLogin={handleLogin} />;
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
<div className="profile-avatar">
  {(user?.name || "User").charAt(0).toUpperCase()}
</div>

<div className="user-profile-details">
  <strong>{user?.name || "User"}</strong>
  <small>{user?.email || ""}</small>

  <button className="logout-button" onClick={handleLogout}>
    Logout
  </button>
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
  <span className="profile-avatar">
    {(user.name || "U").charAt(0).toUpperCase()}
  </span>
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
              <div className="stat-card">
                <div className="stat-icon green">₹</div>
                <p>Total Sales</p>
                <h2>{money(totalRevenue)}</h2>
                <small>{sales.length} completed invoices</small>
              </div>
            </section>

            <section className="dashboard-grid">
              <div className="content-card">
                <div className="section-heading">
                  <div>
                    <h3>Recent Sales</h3>
                    <p>Latest completed transactions</p>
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
                      {sales.slice(0, 5).map(sale => (
                        <tr key={sale.id}>
                          <td>{sale.items.map(item => item.name).join(", ")}</td>
                          <td>{sale.items.reduce((sum, item) => sum + item.quantity, 0)}</td>
                          <td>{money(sale.total)}</td>
                          <td><span className="status completed">Completed</span></td>
                        </tr>
                      ))}
                      {sales.length === 0 && (
                        <tr><td colSpan="4">No sales yet. Create your first bill.</td></tr>
                      )}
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

        {page === "Sales & Billing" && (
          <section className="billing-layout">
            <div className="content-card billing-products">
              <div className="section-heading">
                <div><h3>Available Products</h3><p>Select products to add them to the bill</p></div>
              </div>
              <input className="search-input" placeholder="Search products..."
                value={saleSearch} onChange={e => setSaleSearch(e.target.value)} />
              <div className="billing-product-grid">
                {availableForSale.map(product => (
                  <button className="billing-product" key={product.id}
                    onClick={() => addToCart(product)}>
                    <span className="billing-product-icon">📦</span>
                    <strong>{product.name}</strong>
                    <span>{money(product.price)}</span>
                    <small>{product.stock} in stock</small>
                    <b>+ Add to bill</b>
                  </button>
                ))}
                {availableForSale.length === 0 && <p className="empty-note">No available products found.</p>}
              </div>
            </div>

            <div className="content-card bill-panel">
              <div className="section-heading">
                <div><h3>Current Bill</h3><p>Review items and complete payment</p></div>
                <span className="view-label">{cart.length} items</span>
              </div>
              <label className="field-label">Customer name (optional)</label>
              <input className="search-input" placeholder="Walk-in Customer"
                value={saleCustomer} onChange={e => setSaleCustomer(e.target.value)} />
              <div className="table-wrap">
                <table className="bill-table">
                  <thead><tr><th>Item</th><th>Qty</th><th>Amount</th><th></th></tr></thead>
                  <tbody>
                    {cart.map(item => (
                      <tr key={item.id}>
                        <td><strong>{item.name}</strong><small className="bill-unit-price">{money(item.price)} each</small></td>
                        <td><input className="quantity-input" type="number" min="1"
                          max={products.find(p => p.id === item.id)?.stock || 1}
                          value={item.quantity}
                          onChange={e => changeCartQuantity(item.id, e.target.value)} /></td>
                        <td>{money(item.price * item.quantity)}</td>
                        <td><button className="delete-button" onClick={() => setCart(old => old.filter(x => x.id !== item.id))}>×</button></td>
                      </tr>
                    ))}
                    {cart.length === 0 && <tr><td colSpan="4" className="empty-note">Your bill is empty. Select a product.</td></tr>}
                  </tbody>
                </table>
              </div>
              <label className="field-label">Payment method</label>
              <select className="search-input" value={salePayment} onChange={e => setSalePayment(e.target.value)}>
                <option>Cash</option><option>UPI</option><option>Card</option><option>Other</option>
              </select>
              <div className="bill-total"><span>Grand Total</span><strong>{money(cartTotal)}</strong></div>
              <button className="primary-button complete-sale-button" onClick={completeSale}
                disabled={cart.length === 0}>Complete Sale & Generate Invoice</button>
              <button className="secondary-button clear-cart-button" onClick={() => setCart([])}
                disabled={cart.length === 0}>Clear Bill</button>
            </div>

            <div className="content-card sales-history">
              <div className="section-heading">
                <div><h3>Sales History</h3><p>Completed transactions in this session</p></div>
                <span className="view-label">{sales.length} invoices</span>
              </div>
              <div className="table-wrap">
                <table>
                  <thead><tr><th>Invoice</th><th>Customer</th><th>Date</th><th>Payment</th><th>Total</th></tr></thead>
                  <tbody>
                    {sales.map(sale => (
                      <tr key={sale.id}><td><strong>{sale.id}</strong></td><td>{sale.customer}</td>
                        <td>{sale.date}</td><td>{sale.payment}</td><td>{money(sale.total)}</td></tr>
                    ))}
                    {sales.length === 0 && <tr><td colSpan="5" className="empty-note">No sales recorded yet.</td></tr>}
                  </tbody>
                </table>
              </div>
            </div>
          </section>
        )}

        {page === "Customers" && (
          <section className="customers-page">
            <div className="customer-summary-grid">
              <div className="stat-card">
                <div className="stat-icon blue">♙</div>
                <p>Total Customers</p>
                <h2>{customers.length}</h2>
                <small>Registered customer records</small>
              </div>
              <div className="stat-card">
                <div className="stat-icon green">₹</div>
                <p>Customer Revenue</p>
                <h2>{money(sales.reduce((sum, sale) => sum + (customers.some(c => c.name.toLowerCase() === sale.customer.toLowerCase()) ? sale.total : 0), 0))}</h2>
                <small>Sales linked to registered customers</small>
              </div>
              <div className="stat-card">
                <div className="stat-icon purple">▤</div>
                <p>Recorded Purchases</p>
                <h2>{sales.filter(sale => customers.some(c => c.name.toLowerCase() === sale.customer.toLowerCase())).length}</h2>
                <small>Invoices linked to customers</small>
              </div>
            </div>

            <div className="content-card customer-list-card">
              <div className="section-heading customer-heading">
                <div><h3>Customer Directory</h3><p>Add and manage your customer contact information</p></div>
                <button className="primary-button" onClick={() => openCustomerForm()}>+ Add Customer</button>
              </div>
              <input className="search-input" placeholder="Search by name, phone or email..."
                value={customerSearch} onChange={e => setCustomerSearch(e.target.value)} />
              <div className="table-wrap">
                <table>
                  <thead><tr><th>Customer</th><th>Phone</th><th>Email</th><th>Address</th><th>Purchases</th><th>Actions</th></tr></thead>
                  <tbody>
                    {customers.filter(c => [c.name, c.phone, c.email, c.address].join(" ").toLowerCase().includes(customerSearch.toLowerCase())).map(customer => {
                      const customerSales = sales.filter(sale => sale.customer.toLowerCase() === customer.name.toLowerCase());
                      return (
                        <tr key={customer.id}>
                          <td><strong>{customer.name}</strong><small className="customer-since">Added {customer.createdAt}</small></td>
                          <td>{customer.phone}</td><td>{customer.email || "—"}</td><td>{customer.address || "—"}</td>
                          <td>{customerSales.length}</td>
                          <td className="customer-actions">
                            <button className="edit-button" onClick={() => setSelectedCustomerId(selectedCustomerId === customer.id ? null : customer.id)}>History</button>
                            <button className="edit-button" onClick={() => openCustomerForm(customer)}>Edit</button>
                            <button className="delete-button" onClick={() => deleteCustomer(customer.id)}>Delete</button>
                          </td>
                        </tr>
                      );
                    })}
                    {customers.length === 0 && <tr><td colSpan="6" className="empty-note">No customers added yet. Click “Add Customer” to create your first record.</td></tr>}
                    {customers.length > 0 && customers.filter(c => [c.name, c.phone, c.email, c.address].join(" ").toLowerCase().includes(customerSearch.toLowerCase())).length === 0 && <tr><td colSpan="6" className="empty-note">No customers match your search.</td></tr>}
                  </tbody>
                </table>
              </div>
            </div>

            {selectedCustomerId !== null && (() => {
              const customer = customers.find(c => c.id === selectedCustomerId);
              if (!customer) return null;
              const history = sales.filter(sale => sale.customer.toLowerCase() === customer.name.toLowerCase());
              const spent = history.reduce((sum, sale) => sum + sale.total, 0);
              return (
                <div className="content-card purchase-history-card">
                  <div className="section-heading">
                    <div><h3>Purchase History — {customer.name}</h3><p>{history.length} invoices · Total spent {money(spent)}</p></div>
                    <button className="secondary-button" onClick={() => setSelectedCustomerId(null)}>Close History</button>
                  </div>
                  <div className="table-wrap">
                    <table>
                      <thead><tr><th>Invoice</th><th>Date</th><th>Items</th><th>Payment</th><th>Total</th></tr></thead>
                      <tbody>
                        {history.map(sale => (
                          <tr key={sale.id}><td><strong>{sale.id}</strong></td><td>{sale.date}</td>
                            <td>{sale.items.map(item => `${item.name} × ${item.quantity}`).join(", ")}</td>
                            <td>{sale.payment}</td><td>{money(sale.total)}</td></tr>
                        ))}
                        {history.length === 0 && <tr><td colSpan="5" className="empty-note">No purchases recorded for this customer yet. Use this exact customer name when creating a bill.</td></tr>}
                      </tbody>
                    </table>
                  </div>
                </div>
              );
            })()}
          </section>
        )}

        {page === "Reports" && (
          <section className="reports-page">
            <div className="reports-intro">
              <div>
                <h2>Business Performance</h2>
                <p>Track your store's sales, products and payment activity.</p>
              </div>
              <span className="report-period">Current session</span>
            </div>

            <div className="reports-summary-grid">
              <div className="stat-card">
                <div className="stat-icon green">₹</div>
                <p>Total Revenue</p>
                <h2>{money(totalRevenue)}</h2>
                <small>Revenue from completed sales</small>
              </div>
              <div className="stat-card">
                <div className="stat-icon blue">▤</div>
                <p>Total Orders</p>
                <h2>{sales.length}</h2>
                <small>Completed invoices</small>
              </div>
              <div className="stat-card">
                <div className="stat-icon purple">▣</div>
                <p>Items Sold</p>
                <h2>{totalItemsSold}</h2>
                <small>Total units sold</small>
              </div>
              <div className="stat-card">
                <div className="stat-icon orange">₹</div>
                <p>Average Order Value</p>
                <h2>{money(averageOrderValue)}</h2>
                <small>Revenue divided by orders</small>
              </div>
            </div>

            <div className="reports-main-grid">
              <div className="content-card report-chart-card">
                <div className="section-heading">
                  <div><h3>Sales Overview</h3><p>Revenue across the last 7 days</p></div>
                  <span className="view-label">Daily revenue</span>
                </div>
                <div className="sales-chart">
                  {lastSevenDays.map(day => (
                    <div className="sales-chart-column" key={day.key}>
                      <div className="sales-chart-value">{day.total > 0 ? money(day.total) : "—"}</div>
                      <div className="sales-chart-track">
                        <div className="sales-chart-bar" style={{ height: `${day.total > 0 ? Math.max((day.total / maxDailySales) * 100, 5) : 0}%` }} />
                      </div>
                      <strong>{day.label}</strong>
                    </div>
                  ))}
                </div>
                <p className="chart-footnote">Only sales made during this session are included in this chart.</p>
              </div>

              <div className="content-card payment-report-card">
                <div className="section-heading">
                  <div><h3>Payment Methods</h3><p>Revenue by payment type</p></div>
                </div>
                {paymentBreakdown.length > 0 ? paymentBreakdown.map((item, index) => (
                  <div className="payment-report-row" key={item.method}>
                    <div className="payment-report-info">
                      <strong>{item.method}</strong>
                      <span>{item.count} {item.count === 1 ? "sale" : "sales"}</span>
                    </div>
                    <strong>{money(item.total)}</strong>
                    <div className="payment-report-track">
                      <div className={`payment-report-fill payment-fill-${index}`} style={{ width: `${totalRevenue ? (item.total / totalRevenue) * 100 : 0}%` }} />
                    </div>
                  </div>
                )) : <p className="empty-note">Payment data will appear after your first completed sale.</p>}
              </div>
            </div>

            <div className="reports-bottom-grid">
              <div className="content-card">
                <div className="section-heading">
                  <div><h3>Best-Selling Products</h3><p>Products ranked by units sold</p></div>
                </div>
                <div className="table-wrap">
                  <table>
                    <thead><tr><th>Product</th><th>Units Sold</th><th>Revenue</th></tr></thead>
                    <tbody>
                      {bestSellingProducts.map((item, index) => (
                        <tr key={item.id}><td><strong>{index + 1}. {item.name}</strong></td><td>{item.quantity}</td><td>{money(item.revenue)}</td></tr>
                      ))}
                      {bestSellingProducts.length === 0 && <tr><td colSpan="3" className="empty-note">No product sales to report yet.</td></tr>}
                    </tbody>
                  </table>
                </div>
              </div>

              <div className="content-card">
                <div className="section-heading">
                  <div><h3>Recent Transactions</h3><p>Latest completed invoices</p></div>
                  <button className="text-action" onClick={() => setPage("Sales & Billing")}>View sales</button>
                </div>
                <div className="table-wrap">
                  <table>
                    <thead><tr><th>Invoice</th><th>Customer</th><th>Amount</th></tr></thead>
                    <tbody>
                      {sales.slice(0, 5).map(sale => (
                        <tr key={sale.id}><td><strong>{sale.id}</strong></td><td>{sale.customer}</td><td>{money(sale.total)}</td></tr>
                      ))}
                      {sales.length === 0 && <tr><td colSpan="3" className="empty-note">No transactions recorded yet.</td></tr>}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          </section>
        )}

      
{page === "Settings" ? (
  <section className="content-card settings-page">
    <div className="section-heading">
      <div>
        <h2>Settings</h2>
        <p>Manage your StockFlow account and preferences.</p>
      </div>
    </div>

    <div className="settings-section">
      <h3>👤 Profile Settings</h3>
      <div className="settings-info">
        <p><strong>Name:</strong> {user?.name || "User"}</p>
        <p><strong>Email:</strong> {user?.email || "Not available"}</p>
      </div>
    </div>

    
<div className="settings-section">
  <h3>🏢 Business Settings</h3>

  <form onSubmit={saveBusinessSettings}>
    <label>Business Name</label>
    <input
      type="text"
      value={businessSettings.businessName}
      onChange={e => setBusinessSettings({
        ...businessSettings,
        businessName: e.target.value
      })}
      placeholder="Enter business name"
      required
    />

    <label>Business Email</label>
    <input
      type="email"
      value={businessSettings.businessEmail}
      onChange={e => setBusinessSettings({
        ...businessSettings,
        businessEmail: e.target.value
      })}
      placeholder="Enter business email"
    />

    <label>Phone Number</label>
    <input
      type="tel"
      value={businessSettings.phone}
      onChange={e => setBusinessSettings({
        ...businessSettings,
        phone: e.target.value
      })}
      placeholder="Enter phone number"
    />

    <label>Business Address</label>
    <textarea
      rows="3"
      value={businessSettings.address}
      onChange={e => setBusinessSettings({
        ...businessSettings,
        address: e.target.value
      })}
      placeholder="Enter business address"
    />

    <button className="primary-button" type="submit">
      Save Changes
    </button>

    {settingsMessage && <p>{settingsMessage}</p>}
  </form>
</div>


    <div className="settings-section">
      <h3>🔒 Account Security</h3>
      <p>Your StockFlow account is protected by password authentication.</p>
    </div>

    <div className="settings-section">
      <h3>⚙️ Account Management</h3>
      <button className="primary-button" onClick={handleLogout}>
        Logout
      </button>
    </div>
  </section>
) : page !== "Dashboard" &&
  page !== "Products" &&
  page !== "Sales & Billing" &&
  page !== "Customers" &&
  page !== "Reports" && (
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

      {showCustomerForm && (
        <div className="modal-backdrop">
          <form className="product-modal customer-modal" onSubmit={saveCustomer}>
            <div className="modal-heading">
              <h2>{editingCustomerId !== null ? "Edit Customer" : "Add New Customer"}</h2>
              <button type="button" className="close-button" onClick={() => setShowCustomerForm(false)}>×</button>
            </div>
            <label>Customer Name *</label>
            <input required value={customerForm.name} onChange={e => setCustomerForm({ ...customerForm, name: e.target.value })} placeholder="Enter full name" />
            <label>Phone Number *</label>
            <input required type="tel" value={customerForm.phone} onChange={e => setCustomerForm({ ...customerForm, phone: e.target.value })} placeholder="Enter contact number" />
            <label>Email Address</label>
            <input type="email" value={customerForm.email} onChange={e => setCustomerForm({ ...customerForm, email: e.target.value })} placeholder="customer@example.com" />
            <label>Address</label>
            <textarea rows="3" value={customerForm.address} onChange={e => setCustomerForm({ ...customerForm, address: e.target.value })} placeholder="Enter customer address" />
            <button className="primary-button save-button" type="submit">{editingCustomerId !== null ? "Update Customer" : "Save Customer"}</button>
          </form>
        </div>
      )}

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