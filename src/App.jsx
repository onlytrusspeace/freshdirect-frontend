import React, { useMemo, useState } from 'react';

const PRODUCTS = [
  { id: 1, name: 'Organic Baby Spinach', category: 'Produce', unit: '5 oz clamshell', price: 4.49, stock: 42, emoji: '🥬', color: 'mint', tag: 'Organic' },
  { id: 2, name: 'Heirloom Tomatoes', category: 'Produce', unit: '2 lb case', price: 6.99, stock: 28, emoji: '🍅', color: 'rose', tag: 'Farm fresh' },
  { id: 3, name: 'Whole Carrots', category: 'Produce', unit: '5 lb bag', price: 5.25, stock: 35, emoji: '🥕', color: 'peach', tag: 'Best seller' },
  { id: 4, name: 'Free-Range Eggs', category: 'Dairy & Eggs', unit: '12 count', price: 5.79, stock: 19, emoji: '🥚', color: 'cream', tag: 'Local' },
  { id: 5, name: 'Whole Milk', category: 'Dairy & Eggs', unit: '1 gallon', price: 4.89, stock: 31, emoji: '🥛', color: 'blue', tag: '' },
  { id: 6, name: 'Artisan Cheddar', category: 'Dairy & Eggs', unit: '16 oz block', price: 7.49, stock: 14, emoji: '🧀', color: 'yellow', tag: 'Popular' },
  { id: 7, name: 'Sourdough Loaf', category: 'Bakery', unit: '1 loaf', price: 6.25, stock: 22, emoji: '🍞', color: 'sand', tag: 'Baked today' },
  { id: 8, name: 'Atlantic Salmon', category: 'Seafood', unit: '1 lb portion', price: 13.99, stock: 11, emoji: '🐟', color: 'ice', tag: 'Premium' },
  { id: 9, name: 'Chicken Breast', category: 'Meat', unit: '2 lb pack', price: 10.99, stock: 26, emoji: '🍗', color: 'peach', tag: '' },
  { id: 10, name: 'Fuji Apples', category: 'Produce', unit: '3 lb bag', price: 5.99, stock: 38, emoji: '🍎', color: 'rose', tag: 'Crisp & sweet' },
  { id: 11, name: 'Brown Rice', category: 'Pantry', unit: '5 lb bag', price: 8.49, stock: 47, emoji: '🍚', color: 'cream', tag: '' },
  { id: 12, name: 'Extra Virgin Olive Oil', category: 'Pantry', unit: '500 ml bottle', price: 12.50, stock: 16, emoji: '🫒', color: 'mint', tag: 'Chef pick' }
];

const money = n => `$${n.toFixed(2)}`;
const categories = ['All products', 'Produce', 'Dairy & Eggs', 'Bakery', 'Meat', 'Seafood', 'Pantry'];

function App() {
  const [page, setPage] = useState('shop');
  const [category, setCategory] = useState('All products');
  const [search, setSearch] = useState('');
  const [cart, setCart] = useState({});
  const [orders, setOrders] = useState([]);
  const [checkoutOpen, setCheckoutOpen] = useState(false);
  const [notice, setNotice] = useState('');
  const [form, setForm] = useState({ name: '', email: '', phone: '', address: '', city: '', zip: '', method: 'Delivery', date: '', slot: '9 AM – 12 PM', instructions: '' });

  const filtered = useMemo(() => PRODUCTS.filter(p =>
    (category === 'All products' || p.category === category) &&
    `${p.name} ${p.category}`.toLowerCase().includes(search.toLowerCase())
  ), [category, search]);

  const cartItems = PRODUCTS.filter(p => cart[p.id] > 0);
  const count = cartItems.reduce((s, p) => s + cart[p.id], 0);
  const subtotal = cartItems.reduce((s, p) => s + p.price * cart[p.id], 0);
  const deliveryFee = form.method === 'Delivery' && subtotal > 0 ? (subtotal >= 75 ? 0 : 6.95) : 0;
  const total = subtotal + deliveryFee;

  const updateQty = (id, delta) => setCart(old => {
    const next = { ...old, [id]: Math.max(0, (old[id] || 0) + delta) };
    if (!next[id]) delete next[id];
    return next;
  });
  const updateForm = e => setForm({ ...form, [e.target.name]: e.target.value });
  const showNotice = message => { setNotice(message); window.setTimeout(() => setNotice(''), 3000); };

  const placeOrder = e => {
    e.preventDefault();
    if (!cartItems.length) return;
    const order = {
      id: `FD-${Date.now().toString().slice(-6)}`,
      date: new Date().toLocaleDateString(),
      status: 'Order received',
      items: cartItems.map(p => ({ ...p, quantity: cart[p.id] })),
      total, method: form.method, deliveryDate: form.date, slot: form.slot,
      customer: form.name, address: `${form.address}, ${form.city} ${form.zip}`,
      instructions: form.instructions
    };
    setOrders(old => [order, ...old]);
    setCart({});
    setCheckoutOpen(false);
    setPage('orders');
    showNotice(`Order ${order.id} was placed successfully (demo).`);
  };

  return (
    <div className="app-shell">
      <div className="topline"><span>Fresh food. Reliable delivery.</span><span>Customer support: (800) 555-0148</span></div>
      <header className="header">
        <button className="brand" onClick={() => setPage('shop')} aria-label="FreshDirect home">
          <span className="brand-mark">f</span><span>fresh<span className="brand-light">direct</span><small>FOOD DISTRIBUTION</small></span>
        </button>
        <nav className="main-nav">
          <button className={page === 'shop' ? 'nav-link active' : 'nav-link'} onClick={() => setPage('shop')}>Shop</button>
          <button className={page === 'orders' ? 'nav-link active' : 'nav-link'} onClick={() => setPage('orders')}>My orders</button>
        </nav>
        <div className="header-actions">
          <div className="service-pill"><span className="status-dot"></span> Serving your area</div>
          <button className="cart-button" onClick={() => setCheckoutOpen(true)}><span>🛒</span> Cart <b>{count}</b></button>
        </div>
      </header>

      {page === 'shop' ? (
        <main>
          <section className="hero">
            <div className="hero-copy">
              <div className="eyebrow"><span></span> YOUR LOCAL FOOD PARTNER</div>
              <h1>Good food,<br /><em>delivered</em> your way.</h1>
              <p>Quality ingredients from trusted suppliers, delivered on a schedule that works for you.</p>
              <button className="primary-button" onClick={() => document.getElementById('catalog')?.scrollIntoView({ behavior: 'smooth' })}>Explore products <span>→</span></button>
              <div className="hero-trust"><span>✓ Carefully sourced</span><span>✓ Flexible delivery</span><span>✓ Freshness guaranteed</span></div>
            </div>
            <div className="hero-art">
              <div className="art-orbit orbit-one"></div><div className="art-orbit orbit-two"></div>
              <div className="produce-emoji">🥑</div><div className="produce-small p1">🍅</div><div className="produce-small p2">🥬</div><div className="produce-small p3">🥕</div>
              <div className="fresh-stamp"><span>FRESH</span><b>FROM<br />SOURCE</b></div>
              <div className="art-caption">A better way to stock up.</div>
            </div>
          </section>

          <section className="benefit-strip">
            <div><span className="benefit-icon">🚚</span><span><b>Flexible delivery</b><small>Choose a time that fits</small></span></div>
            <div><span className="benefit-icon">🌱</span><span><b>Quality ingredients</b><small>Trusted food suppliers</small></span></div>
            <div><span className="benefit-icon">📦</span><span><b>Easy reordering</b><small>Your essentials, simplified</small></span></div>
            <div><span className="benefit-icon">🤝</span><span><b>Here to help</b><small>Friendly customer support</small></span></div>
          </section>

          <section className="catalog-section" id="catalog">
            <div className="section-heading">
              <div><div className="eyebrow">THE FRESHDIRECT MARKET</div><h2>Shop our products</h2><p>Everyday essentials and quality ingredients for your kitchen.</p></div>
              <div className="search-box"><span>⌕</span><input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search products..." aria-label="Search products" /><kbd>⌘ K</kbd></div>
            </div>
            <div className="catalog-layout">
              <aside className="category-list"><h3>Categories</h3>{categories.map(c => <button key={c} onClick={() => setCategory(c)} className={category === c ? 'category active' : 'category'}>{c}<span>{c === 'All products' ? PRODUCTS.length : PRODUCTS.filter(p => p.category === c).length}</span></button>)}
                <div className="promo-card"><span>✦</span><b>Stock up & save</b><p>Free delivery on orders over $75.</p></div>
              </aside>
              <div className="product-area">
                <div className="results-row"><span><b>{filtered.length}</b> products</span><span>Prices shown in USD</span></div>
                <div className="product-grid">
                  {filtered.map(p => <article className="product-card" key={p.id}>
                    <div className={`product-art ${p.color}`}><span className="product-emoji">{p.emoji}</span>{p.tag && <span className="product-tag">{p.tag}</span>}<button className="quick-add" onClick={() => updateQty(p.id, 1)} aria-label={`Add ${p.name}`}>+</button></div>
                    <div className="product-info"><div className="product-category">{p.category}</div><h3>{p.name}</h3><p>{p.unit}</p><div className="product-bottom"><div><b>{money(p.price)}</b><small> / unit</small></div><button className="add-button" onClick={() => updateQty(p.id, 1)}>{cart[p.id] ? `Added · ${cart[p.id]}` : 'Add to cart'}</button></div><div className="stock-line"><span className="stock-dot"></span>{p.stock} available</div></div>
                  </article>)}
                </div>
                {filtered.length === 0 && <div className="empty-state"><span>🔎</span><h3>No products found</h3><p>Try another search or category.</p></div>}
              </div>
            </div>
          </section>
        </main>
      ) : (
        <main className="orders-page">
          <div className="page-intro"><div className="eyebrow">YOUR ACCOUNT</div><h1>Order history</h1><p>Review your recent orders and follow their progress.</p></div>
          {orders.length === 0 ? <div className="empty-orders"><div className="empty-icon">📦</div><h2>Your orders will appear here</h2><p>You haven't placed an order in this session yet. Browse the market to get started.</p><button className="primary-button" onClick={() => setPage('shop')}>Browse products →</button></div> :
            <div className="order-list">{orders.map(o => <article className="order-card" key={o.id}><div className="order-top"><div><small>ORDER NUMBER</small><h3>{o.id}</h3></div><span className="order-status"><i></i>{o.status}</span></div><div className="order-meta"><span>Placed {o.date}</span><span>{o.method} · {o.deliveryDate || 'Date not selected'} · {o.slot}</span><b>{money(o.total)}</b></div><div className="order-products">{o.items.map(i => <span key={i.id}>{i.emoji} {i.quantity} × {i.name}</span>)}</div><div className="tracking"><div className="tracking-step done"><i>✓</i><span>Received</span></div><div className="tracking-line"></div><div className="tracking-step"><i>2</i><span>Preparing</span></div><div className="tracking-line"></div><div className="tracking-step"><i>3</i><span>Out for {o.method.toLowerCase()}</span></div><div className="tracking-line"></div><div className="tracking-step"><i>4</i><span>Complete</span></div></div><p className="demo-note">Demo tracking: connect an order-management service to display live fulfillment updates.</p></article>)}</div>}
        </main>
      )}

      <footer className="footer"><div className="footer-brand"><span className="brand-mark">f</span><b>freshdirect</b></div><span>Fresh food. Reliable delivery.</span><span>© {new Date().getFullYear()} FreshDirect Distribution · Demo application</span></footer>

      {count > 0 && !checkoutOpen && <button className="floating-cart" onClick={() => setCheckoutOpen(true)}>🛒 View cart <b>{count}</b><strong>{money(subtotal)}</strong></button>}

      {checkoutOpen && <div className="modal-backdrop" onMouseDown={e => { if (e.target === e.currentTarget) setCheckoutOpen(false); }}>
        <section className="checkout-modal" role="dialog" aria-modal="true" aria-labelledby="checkout-title">
          <div className="modal-header"><div><div className="eyebrow">ALMOST THERE</div><h2 id="checkout-title">Your cart & checkout</h2></div><button className="close-button" onClick={() => setCheckoutOpen(false)}>×</button></div>
          <div className="checkout-content">
            <div className="checkout-items"><h3>Order summary <span>{count} items</span></h3>
              {cartItems.length === 0 ? <p className="muted">Your cart is empty. Add some products first.</p> : cartItems.map(p => <div className="cart-row" key={p.id}><div className={`cart-thumb ${p.color}`}>{p.emoji}</div><div className="cart-product"><b>{p.name}</b><small>{p.unit}</small><strong>{money(p.price * cart[p.id])}</strong></div><div className="qty-control"><button onClick={() => updateQty(p.id, -1)}>−</button><b>{cart[p.id]}</b><button onClick={() => updateQty(p.id, 1)}>+</button></div></div>)}
              <div className="totals"><div><span>Subtotal</span><b>{money(subtotal)}</b></div><div><span>Delivery</span><b>{deliveryFee === 0 ? 'Free' : money(deliveryFee)}</b></div><div className="grand-total"><span>Total</span><b>{money(total)}</b></div></div>
            </div>
            <form className="checkout-form" onSubmit={placeOrder}>
              <h3>Delivery details</h3>
              <label>Full name<input name="name" value={form.name} onChange={updateForm} required placeholder="Your name" /></label>
              <div className="form-two"><label>Email address<input type="email" name="email" value={form.email} onChange={updateForm} required placeholder="you@example.com" /></label><label>Phone<input name="phone" value={form.phone} onChange={updateForm} required placeholder="(555) 555-5555" /></label></div>
              <label>Fulfillment method<select name="method" value={form.method} onChange={updateForm}><option>Delivery</option><option>Pickup</option></select></label>
              {form.method === 'Delivery' && <><label>Street address<input name="address" value={form.address} onChange={updateForm} required placeholder="123 Main Street" /></label><div className="form-two"><label>City<input name="city" value={form.city} onChange={updateForm} required placeholder="City" /></label><label>ZIP code<input name="zip" value={form.zip} onChange={updateForm} required placeholder="ZIP" /></label></div></>}
              <div className="form-two"><label>{form.method === 'Pickup' ? 'Pickup date' : 'Delivery date'}<input type="date" name="date" value={form.date} onChange={updateForm} required min={new Date().toISOString().slice(0,10)} /></label><label>Preferred time<select name="slot" value={form.slot} onChange={updateForm}><option>9 AM – 12 PM</option><option>12 PM – 3 PM</option><option>3 PM – 6 PM</option><option>6 PM – 8 PM</option></select></label></div>
              <label>Special {form.method.toLowerCase()} instructions <textarea name="instructions" value={form.instructions} onChange={updateForm} rows="2" placeholder="Gate code, drop-off preferences, or other notes..." /></label>
              <div className="secure-note">🔒 Demo checkout. No payment information is collected.</div>
              <button className="primary-button place-order" type="submit" disabled={!cartItems.length}>Place demo order · {money(total)}</button>
            </form>
          </div>
        </section>
      </div>}
      {notice && <div className="toast">✓ {notice}</div>}
    </div>
  );
}

export default App;