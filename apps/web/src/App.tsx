import { FormEvent, useEffect, useMemo, useState } from "react";
import {
  Boxes,
  CheckCircle2,
  FileText,
  LogIn,
  LogOut,
  Pencil,
  Plus,
  RefreshCw,
  Save,
  Search,
  ShieldCheck,
  Trash2,
  UserPlus,
  XCircle
} from "lucide-react";
import { api, ApiError } from "./api";
import type { AdminUser, Product, ProductFormInput, User } from "./types";

const emptyProduct: ProductFormInput = {
  name: "",
  description: "",
  price: "49.99",
  stock: "10"
};

type AuthMode = "login" | "register";

export default function App() {
  const [token, setToken] = useState(() => localStorage.getItem("primetrade_token") ?? "");
  const [user, setUser] = useState<User | null>(null);
  const [authMode, setAuthMode] = useState<AuthMode>("login");
  const [authForm, setAuthForm] = useState({
    name: "Demo User",
    email: "admin@primetrade.ai",
    password: "Admin@12345"
  });
  const [products, setProducts] = useState<Product[]>([]);
  const [search, setSearch] = useState("");
  const [productForm, setProductForm] = useState<ProductFormInput>(emptyProduct);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [adminUsers, setAdminUsers] = useState<AdminUser[]>([]);
  const [loading, setLoading] = useState(false);
  const [notice, setNotice] = useState<{ type: "success" | "error"; text: string } | null>(null);

  const isAdmin = user?.role === "ADMIN";
  const inventoryValue = useMemo(
    () => products.reduce((total, product) => total + product.price * product.stock, 0),
    [products]
  );

  useEffect(() => {
    if (!token) {
      return;
    }

    api
      .me(token)
      .then(({ user: nextUser }) => setUser(nextUser))
      .catch(() => {
        localStorage.removeItem("primetrade_token");
        setToken("");
      });
  }, [token]);

  useEffect(() => {
    if (token && user) {
      void loadProducts();
      if (user.role === "ADMIN") {
        void loadAdminUsers();
      }
    }
  }, [token, user]);

  async function run<T>(action: () => Promise<T>, success?: string) {
    setLoading(true);
    setNotice(null);
    try {
      const result = await action();
      if (success) {
        setNotice({ type: "success", text: success });
      }
      return result;
    } catch (error) {
      const message = error instanceof ApiError ? error.message : "Something went wrong";
      setNotice({ type: "error", text: message });
      return undefined;
    } finally {
      setLoading(false);
    }
  }

  async function handleAuth(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const result = await run(
      () =>
        authMode === "login"
          ? api.login({ email: authForm.email, password: authForm.password })
          : api.register(authForm),
      authMode === "login" ? "Logged in successfully" : "Account created"
    );

    if (result) {
      localStorage.setItem("primetrade_token", result.token);
      setToken(result.token);
      setUser(result.user);
    }
  }

  async function loadProducts() {
    const result = await run(() => api.products(token, search));
    if (result) {
      setProducts(result.items);
    }
  }

  async function loadAdminUsers() {
    const result = await run(() => api.adminUsers(token));
    if (result) {
      setAdminUsers(result.users);
    }
  }

  async function saveProduct(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const result = await run(
      () =>
        editingId
          ? api.updateProduct(token, editingId, productForm)
          : api.createProduct(token, productForm),
      editingId ? "Product updated" : "Product created"
    );

    if (result) {
      setProductForm(emptyProduct);
      setEditingId(null);
      await loadProducts();
    }
  }

  async function removeProduct(id: string) {
    await run(() => api.deleteProduct(token, id), "Product deleted");
    await loadProducts();
  }

  function editProduct(product: Product) {
    setEditingId(product.id);
    setProductForm({
      name: product.name,
      description: product.description ?? "",
      price: String(product.price),
      stock: String(product.stock)
    });
  }

  function logout() {
    localStorage.removeItem("primetrade_token");
    setToken("");
    setUser(null);
    setProducts([]);
    setAdminUsers([]);
    setNotice({ type: "success", text: "Logged out" });
  }

  if (!user) {
    return (
      <main className="app-shell auth-shell">
        <section className="brand-panel">
          <div className="brand-mark">
            <Boxes size={30} />
          </div>
          <h1>Primetrade API Console</h1>
          <p>Secure REST APIs, role-based access, PostgreSQL schema, Swagger docs, and a working UI in one reviewable submission.</p>
          <div className="spec-grid" aria-label="Project highlights">
            <span>JWT Auth</span>
            <span>RBAC</span>
            <span>Prisma</span>
            <span>Swagger</span>
          </div>
        </section>

        <section className="auth-card">
          <div className="tab-list" role="tablist" aria-label="Authentication mode">
            <button className={authMode === "login" ? "active" : ""} type="button" onClick={() => setAuthMode("login")}>
              <LogIn size={16} />
              Login
            </button>
            <button
              className={authMode === "register" ? "active" : ""}
              type="button"
              onClick={() => {
                setAuthMode("register");
                setAuthForm({ name: "Demo User", email: "demo@primetrade.ai", password: "User@12345" });
              }}
            >
              <UserPlus size={16} />
              Register
            </button>
          </div>

          <form onSubmit={handleAuth} className="form-stack">
            {authMode === "register" && (
              <label>
                Name
                <input value={authForm.name} onChange={(event) => setAuthForm({ ...authForm, name: event.target.value })} />
              </label>
            )}
            <label>
              Email
              <input
                type="email"
                value={authForm.email}
                onChange={(event) => setAuthForm({ ...authForm, email: event.target.value })}
              />
            </label>
            <label>
              Password
              <input
                type="password"
                value={authForm.password}
                onChange={(event) => setAuthForm({ ...authForm, password: event.target.value })}
              />
            </label>
            <button className="primary-button" type="submit" disabled={loading}>
              {authMode === "login" ? <LogIn size={18} /> : <UserPlus size={18} />}
              {authMode === "login" ? "Login" : "Create Account"}
            </button>
          </form>

          <button
            className="ghost-button full"
            type="button"
            onClick={() => setAuthForm({ name: "Primetrade Admin", email: "admin@primetrade.ai", password: "Admin@12345" })}
          >
            <ShieldCheck size={16} />
            Fill Admin Demo
          </button>

          <Notice notice={notice} />
        </section>
      </main>
    );
  }

  return (
    <main className="app-shell">
      <header className="topbar">
        <div>
          <p className="eyebrow">API Dashboard</p>
          <h1>Products Workspace</h1>
        </div>
        <div className="user-strip">
          <span className={`role-pill ${isAdmin ? "admin" : ""}`}>
            <ShieldCheck size={14} />
            {user.role}
          </span>
          <span>{user.name}</span>
          <button type="button" className="icon-button" onClick={logout} aria-label="Logout" title="Logout">
            <LogOut size={18} />
          </button>
        </div>
      </header>

      <Notice notice={notice} />

      <section className="metric-row">
        <Metric label="Visible products" value={products.length.toString()} />
        <Metric label="Inventory value" value={`$${inventoryValue.toLocaleString(undefined, { maximumFractionDigits: 2 })}`} />
        <Metric label="Access level" value={isAdmin ? "All records" : "Own records"} />
      </section>

      <section className="workspace-grid">
        <form className="editor-panel" onSubmit={saveProduct}>
          <div className="panel-heading">
            <div>
              <p className="eyebrow">{editingId ? "Edit" : "Create"}</p>
              <h2>{editingId ? "Update Product" : "New Product"}</h2>
            </div>
            {editingId && (
              <button
                type="button"
                className="icon-button"
                title="Cancel edit"
                aria-label="Cancel edit"
                onClick={() => {
                  setEditingId(null);
                  setProductForm(emptyProduct);
                }}
              >
                <XCircle size={18} />
              </button>
            )}
          </div>

          <label>
            Product name
            <input
              value={productForm.name}
              onChange={(event) => setProductForm({ ...productForm, name: event.target.value })}
              placeholder="BTC Signal Plan"
              required
            />
          </label>
          <label>
            Description
            <textarea
              value={productForm.description}
              onChange={(event) => setProductForm({ ...productForm, description: event.target.value })}
              placeholder="Premium analytics product"
              rows={4}
            />
          </label>
          <div className="field-grid">
            <label>
              Price
              <input
                type="number"
                min="0"
                step="0.01"
                value={productForm.price}
                onChange={(event) => setProductForm({ ...productForm, price: event.target.value })}
                required
              />
            </label>
            <label>
              Stock
              <input
                type="number"
                min="0"
                step="1"
                value={productForm.stock}
                onChange={(event) => setProductForm({ ...productForm, stock: event.target.value })}
                required
              />
            </label>
          </div>
          <button className="primary-button" type="submit" disabled={loading}>
            {editingId ? <Save size={18} /> : <Plus size={18} />}
            {editingId ? "Save Changes" : "Create Product"}
          </button>
        </form>

        <section className="list-panel">
          <div className="list-toolbar">
            <div className="search-box">
              <Search size={17} />
              <input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search products" />
            </div>
            <button type="button" className="icon-button" onClick={loadProducts} aria-label="Refresh products" title="Refresh products">
              <RefreshCw size={18} />
            </button>
            <a className="icon-button" href="http://localhost:4000/api/docs" target="_blank" rel="noreferrer" aria-label="Open API docs" title="Open API docs">
              <FileText size={18} />
            </a>
          </div>

          <div className="product-list">
            {products.map((product) => (
              <article className="product-card" key={product.id}>
                <div>
                  <h3>{product.name}</h3>
                  <p>{product.description || "No description"}</p>
                  <div className="product-meta">
                    <span>${product.price.toLocaleString()}</span>
                    <span>{product.stock} units</span>
                  </div>
                </div>
                <div className="card-actions">
                  <button type="button" className="icon-button" onClick={() => editProduct(product)} aria-label={`Edit ${product.name}`} title="Edit">
                    <Pencil size={17} />
                  </button>
                  <button type="button" className="icon-button danger" onClick={() => removeProduct(product.id)} aria-label={`Delete ${product.name}`} title="Delete">
                    <Trash2 size={17} />
                  </button>
                </div>
              </article>
            ))}

            {products.length === 0 && <div className="empty-state">No products found.</div>}
          </div>
        </section>
      </section>

      {isAdmin && (
        <section className="admin-panel">
          <div className="panel-heading">
            <div>
              <p className="eyebrow">Admin</p>
              <h2>User Access Review</h2>
            </div>
            <button type="button" className="icon-button" onClick={loadAdminUsers} aria-label="Refresh users" title="Refresh users">
              <RefreshCw size={18} />
            </button>
          </div>
          <div className="user-table">
            {adminUsers.map((adminUser) => (
              <div className="user-row" key={adminUser.id}>
                <span>{adminUser.name}</span>
                <span>{adminUser.email}</span>
                <span>{adminUser.role}</span>
                <span>{adminUser._count.products} products</span>
              </div>
            ))}
          </div>
        </section>
      )}
    </main>
  );
}

function Metric({ label, value }: { label: string; value: string }) {
  return (
    <article className="metric-card">
      <span>{label}</span>
      <strong>{value}</strong>
    </article>
  );
}

function Notice({ notice }: { notice: { type: "success" | "error"; text: string } | null }) {
  if (!notice) {
    return null;
  }

  return (
    <div className={`notice ${notice.type}`} role="status">
      {notice.type === "success" ? <CheckCircle2 size={18} /> : <XCircle size={18} />}
      {notice.text}
    </div>
  );
}
