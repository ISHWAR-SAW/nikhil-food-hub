import React, { useEffect, useMemo, useState } from 'react';
import { createRoot } from 'react-dom/client';
import {
  ArrowRight,
  Clock,
  Flame,
  MapPin,
  Menu as MenuIcon,
  MessageCircle,
  Minus,
  Phone,
  Plus,
  Search,
  ShoppingBag,
  Sparkles,
  Trash2,
  Utensils,
  X,
} from 'lucide-react';
import BrandLogo from './components/BrandLogo.jsx';
import DishVisual from './components/DishVisual.jsx';
import {
  SHOP_ADDRESS,
  SHOP_HOURS,
  SHOP_PHONE,
  categories,
  categoryCards,
  galleryImages,
  menuItems,
} from './data/menu.js';
import './style.css';

const NAV_LINKS = [
  { id: 'home', label: 'Home' },
  { id: 'menu', label: 'Menu' },
  { id: 'offers', label: 'Offers' },
  { id: 'about', label: 'About' },
  { id: 'contact', label: 'Contact' },
];

function App() {
  const [activeCategory, setActiveCategory] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [cart, setCart] = useState({});
  const [cartOpen, setCartOpen] = useState(false);
  const [mobileMenu, setMobileMenu] = useState(false);
  const [activeSection, setActiveSection] = useState('home');
  const [customerName, setCustomerName] = useState('');
  const [customerAddress, setCustomerAddress] = useState('');

  const waNumber = SHOP_PHONE.replace(/\D/g, '');

  // Highlight the currently visible section in the sticky navbar.
  useEffect(() => {
    const sections = NAV_LINKS.map(link => document.getElementById(link.id)).filter(Boolean);
    if (!sections.length) return undefined;

    const observer = new IntersectionObserver(
      entries => {
        const visible = entries.find(entry => entry.isIntersecting);
        if (visible) setActiveSection(visible.target.id);
      },
      { rootMargin: '-40% 0px -50% 0px', threshold: 0.05 }
    );

    sections.forEach(sec => observer.observe(sec));
    return () => observer.disconnect();
  }, []);

  const popularPicks = useMemo(() => menuItems.filter(item => item.popular), []);

  const visibleItems = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return menuItems.filter(item => {
      const matchesCategory = activeCategory === 'All' || item.category === activeCategory;
      const matchesQuery =
        !q ||
        item.name.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q) ||
        item.note.toLowerCase().includes(q);
      return matchesCategory && matchesQuery;
    });
  }, [activeCategory, searchQuery]);

  const cartItems = useMemo(() => menuItems.filter(item => cart[item.id] > 0), [cart]);
  const count = Object.values(cart).reduce((sum, qty) => sum + qty, 0);
  const subtotal = cartItems.reduce((sum, item) => sum + (item.price || 0) * cart[item.id], 0);
  const hasTbcItem = cartItems.some(item => item.price == null);

  const updateQty = (id, delta) => {
    setCart(old => {
      const next = { ...old, [id]: Math.max(0, (old[id] || 0) + delta) };
      if (!next[id]) delete next[id];
      return next;
    });
  };

  const removeItem = id => {
    setCart(old => {
      const next = { ...old };
      delete next[id];
      return next;
    });
  };

  const selectCategoryAndScroll = category => {
    setActiveCategory(category);
    const el = document.getElementById('menu');
    if (el) el.scrollIntoView({ behavior: 'smooth' });
  };

  const placeOrder = () => {
    if (!count) return;
    if (!customerName.trim() || !customerAddress.trim()) {
      alert('Please enter your name and delivery address.');
      return;
    }
    if (!waNumber) {
      alert('Please add the shop WhatsApp number in src/data/menu.js before using online ordering.');
      return;
    }

    const lines = cartItems.map(item =>
      item.price == null
        ? `• ${item.name} × ${cart[item.id]} — Price TBC`
        : `• ${item.name} × ${cart[item.id]} — ₹${item.price * cart[item.id]}`
    );

    const text = [
      'Hello Nikhil Food Hub! I would like to place an order:',
      '',
      ...lines,
      '',
      `Total: ₹${subtotal}${hasTbcItem ? ' (+ TBC items)' : ''}`,
      `Name: ${customerName.trim()}`,
      `Delivery Address: ${customerAddress.trim()}`,
      '',
      'Please confirm my order. Thank you!',
    ].join('\n');

    window.open(`https://wa.me/${waNumber}?text=${encodeURIComponent(text)}`, '_blank', 'noopener,noreferrer');
  };

  return (
    <>
      <header className="topbar">
        <BrandLogo />
        <nav className={mobileMenu ? 'nav open' : 'nav'} aria-label="Primary navigation">
          {NAV_LINKS.map(link => (
            <a
              key={link.id}
              href={`#${link.id}`}
              className={activeSection === link.id ? 'active' : ''}
              onClick={() => setMobileMenu(false)}
            >
              {link.label}
            </a>
          ))}
        </nav>
        <div className="top-actions">
          <button
            className="cart-button"
            onClick={() => setCartOpen(true)}
            aria-label={`Open cart with ${count} items`}
          >
            <ShoppingBag size={18} />
            <span>Cart</span>
            <b>{count}</b>
          </button>
          <button
            className="menu-toggle"
            onClick={() => setMobileMenu(!mobileMenu)}
            aria-label={mobileMenu ? 'Close menu' : 'Open menu'}
            aria-expanded={mobileMenu}
          >
            {mobileMenu ? <X size={22} /> : <MenuIcon size={22} />}
          </button>
        </div>
      </header>

      <main>
        {/* 2. Cinematic Homepage Hero */}
        <section className="hero" id="home">
          <div className="hero-inner">
            <div className="hero-copy fade-up">
              <span className="eyebrow">
                <Flame size={15} /> NIKHIL FOOD HUB • PUNDAG, RANCHI
              </span>
              <h1>
                Cravings Made
                <br />
                <em>Delicious.</em>
              </h1>
              <p className="hero-subtitle">Freshly Prepared. Deliciously Served.</p>
              <p className="hero-intro">
                Wok-tossed Chowmein, crispy golden Kathi Rolls, steaming soups and sizzling Indo-Chinese specials—cooked fresh to order at pocket-friendly prices.
              </p>
              <div className="hero-buttons">
                <a className="primary-btn pulse-btn" href="#menu">
                  Order Now <ArrowRight size={18} />
                </a>
                <a className="outline-btn" href="#contact">
                  <MapPin size={16} /> Find Us
                </a>
              </div>
              <div className="hero-points">
                <span>✓ Wok-fresh every order</span>
                <span>✓ Starting at ₹20</span>
                <span>✓ Fast WhatsApp ordering</span>
              </div>
            </div>

            <div className="hero-floats" aria-hidden="true">
              <div className="floating-card float-one">
                <span className="float-dot" />
                <div>
                  <small>HOT &amp; FRESH</small>
                  <b>Wok-Tossed Daily</b>
                </div>
              </div>
              <div className="floating-card float-two">
                <Sparkles size={18} className="float-icon" />
                <div>
                  <small>POCKET FRIENDLY</small>
                  <b>Bites from ₹20</b>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 5. Food Discovery: Category Cards & Popular Picks */}
        <section className="discovery-section section-wrap">
          <div className="section-heading">
            <div>
              <span className="eyebrow">EXPLORE BY CATEGORY</span>
              <h2>
                What are you <em>craving?</em>
              </h2>
            </div>
            <p className="section-sub">Tap a category to jump straight to your favourites.</p>
          </div>

          <div className="category-cards">
            {categoryCards.map(cat => (
              <button
                key={cat.name}
                type="button"
                className={`category-card ${activeCategory === cat.name ? 'selected' : ''}`}
                onClick={() => selectCategoryAndScroll(cat.name)}
              >
                <div className="category-thumb">
                  <img src={cat.image} alt={cat.name} loading="lazy" decoding="async" />
                </div>
                <div className="category-meta">
                  <h3>{cat.name}</h3>
                  <p>{cat.tagline}</p>
                  <span>{cat.count}</span>
                </div>
                <ArrowRight size={16} className="category-arrow" />
              </button>
            ))}
          </div>

          <div className="popular-block">
            <div className="popular-head">
              <div>
                <span className="eyebrow">
                  <Flame size={14} /> CUSTOMER FAVOURITES
                </span>
                <h3>Popular Picks</h3>
              </div>
              <a href="#menu" className="text-link">
                View full menu <ArrowRight size={15} />
              </a>
            </div>
            <div className="popular-grid">
              {popularPicks.map(item => (
                <article className="popular-card" key={`pop-${item.id}`}>
                  <DishVisual item={item} className="popular-media" />
                  <div className="popular-body">
                    <span className="popular-badge">Popular</span>
                    <h4>{item.name}</h4>
                    <div className="popular-foot">
                      <strong>₹{item.price}</strong>
                      <button
                        type="button"
                        className="mini-add"
                        onClick={() => updateQty(item.id, 1)}
                        aria-label={`Add ${item.name} to cart`}
                      >
                        <Plus size={16} /> Add
                      </button>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* 3 & 5. Premium Food Menu Section */}
        <section className="menu-section section-wrap" id="menu">
          <div className="section-heading">
            <div>
              <span className="eyebrow">OUR FULL MENU</span>
              <h2>
                Freshly made <em>for you</em>
              </h2>
              <p className="section-sub">Every dish is prepared hot on order with crisp veggies and bold Indo-Chinese spices.</p>
            </div>
            <span className="menu-stamp">
              <Utensils size={18} />
              MADE
              <br />
              FRESH
            </span>
          </div>

          <div className="menu-controls">
            <div className="category-tabs" role="tablist" aria-label="Menu categories">
              {categories.map(category => (
                <button
                  key={category}
                  type="button"
                  role="tab"
                  aria-selected={activeCategory === category}
                  className={activeCategory === category ? 'tab active' : 'tab'}
                  onClick={() => setActiveCategory(category)}
                >
                  {category}
                </button>
              ))}
            </div>

            <label className="search-box">
              <Search size={17} aria-hidden="true" />
              <input
                type="search"
                value={searchQuery}
                onChange={e => setSearchQuery(e.target.value)}
                placeholder="Search Chowmein, Roll, Soup..."
                aria-label="Search menu dishes"
              />
            </label>
          </div>

          {visibleItems.length === 0 ? (
            <div className="empty-filter">
              <p>No dishes matched "{searchQuery}".</p>
              <button
                type="button"
                className="outline-dark-btn"
                onClick={() => {
                  setSearchQuery('');
                  setActiveCategory('All');
                }}
              >
                Reset filters
              </button>
            </div>
          ) : (
            <div className="menu-grid">
              {visibleItems.map(item => (
                <article className="menu-card" key={item.id}>
                  <div className="menu-card-media">
                    <DishVisual item={item} className="dish-media" />
                    {item.popular && <span className="card-badge">Popular</span>}
                    {cart[item.id] > 0 && <span className="qty-pill">In cart: {cart[item.id]}</span>}
                  </div>
                  <div className="dish-info">
                    <span className="dish-category">{item.category}</span>
                    <h3>{item.name}</h3>
                    <p>{item.note}</p>
                    <div className="dish-bottom">
                      <strong>{item.price == null ? 'Price TBC' : `₹${item.price}`}</strong>
                      {item.price == null ? (
                        <span className="ask-price">Ask in store</span>
                      ) : cart[item.id] > 0 ? (
                        <div className="inline-qty">
                          <button
                            type="button"
                            onClick={() => updateQty(item.id, -1)}
                            aria-label={`Decrease ${item.name} quantity`}
                          >
                            <Minus size={15} />
                          </button>
                          <b>{cart[item.id]}</b>
                          <button
                            type="button"
                            onClick={() => updateQty(item.id, 1)}
                            aria-label={`Increase ${item.name} quantity`}
                          >
                            <Plus size={15} />
                          </button>
                        </div>
                      ) : (
                        <button
                          type="button"
                          className="add-btn"
                          onClick={() => updateQty(item.id, 1)}
                          aria-label={`Add ${item.name} to cart`}
                        >
                          <Plus size={16} /> Add to Cart
                        </button>
                      )}
                    </div>
                  </div>
                </article>
              ))}
            </div>
          )}

          <p className="menu-note">
            * Pakora price is to be confirmed. Please check with the shop on WhatsApp or in store.
          </p>
        </section>

        {/* 7. Special Offers Section (Clearly marked promotional placeholders) */}
        <section className="offer-section" id="offers">
          <div className="offer-wrap">
            <div className="section-heading light">
              <div>
                <span className="eyebrow light">SPECIAL PROMOTIONS</span>
                <h2>
                  Today&apos;s <em>featured</em> combos
                </h2>
              </div>
              <p className="section-sub light">
                Promotional placeholders — confirm active shop specials directly on WhatsApp or at the counter.
              </p>
            </div>

            <div className="offer-grid">
              <article className="offer-card">
                <div className="offer-photo">
                  <img src="/images/mix-chowmein.webp" alt="Mix Chowmein special" loading="lazy" decoding="async" />
                </div>
                <div className="offer-copy">
                  <span className="offer-tag-pill">Shop Offer • Confirm in Store</span>
                  <h3>Evening Wok Special</h3>
                  <p>
                    Pair your favourite Chowmein with a steaming bowl of soup. Ask us for today&apos;s combo availability when ordering.
                  </p>
                  <a href="#menu" className="light-btn">
                    Order Now <ArrowRight size={16} />
                  </a>
                </div>
              </article>

              <article className="offer-card">
                <div className="offer-photo">
                  <img src="/images/veg-manchurian.webp" alt="Veg Manchurian special" loading="lazy" decoding="async" />
                </div>
                <div className="offer-copy">
                  <span className="offer-tag-pill">Group Placeholder • Ask on WhatsApp</span>
                  <h3>Family &amp; Friends Platter</h3>
                  <p>
                    Planning an evening snack for the group? Message us on WhatsApp to confirm custom platter availability and pricing.
                  </p>
                  <a
                    href={`https://wa.me/${waNumber}?text=${encodeURIComponent('Hello Nikhil Food Hub! Please share today’s available offers or combos.')}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="light-btn"
                  >
                    Ask on WhatsApp <MessageCircle size={16} />
                  </a>
                </div>
              </article>
            </div>
          </div>
        </section>

        {/* 8. About Nikhil Food Hub & Gallery */}
        <section className="about-section section-wrap" id="about">
          <div className="about-grid">
            <div className="about-copy">
              <span className="eyebrow">OUR STORY</span>
              <h2>
                About <em>Nikhil Food Hub</em>
              </h2>
              <p>
                Located at Gandhi Chowk, Pundag, Ranchi, Nikhil Food Hub brings together the bold, smoky flavours of Indian street-style Chinese cooking with clean, freshly prepared ingredients.
              </p>
              <p>
                From sizzling wok-tossed chowmein and flaky golden kathi rolls to comforting hot soups and crispy Manchurian, every plate is cooked fresh when you order—so it arrives hot, flavourful and satisfying.
              </p>
              <div className="about-stats">
                <div>
                  <strong>15+</strong>
                  <span>Freshly made dishes</span>
                </div>
                <div>
                  <strong>₹20</strong>
                  <span>Starting price</span>
                </div>
                <div>
                  <strong>Daily</strong>
                  <span>{SHOP_HOURS}</span>
                </div>
              </div>
            </div>

            <div className="gallery-grid" aria-label="Nikhil Food Hub food gallery">
              {galleryImages.map(img => (
                <figure className="gallery-item" key={img.src}>
                  <img src={img.src} alt={img.alt} loading="lazy" decoding="async" />
                  <figcaption>{img.label}</figcaption>
                </figure>
              ))}
            </div>
          </div>
        </section>

        {/* Contact & Location */}
        <section className="contact-section section-wrap" id="contact">
          <div className="section-heading">
            <div>
              <span className="eyebrow">VISIT OR ORDER</span>
              <h2>
                Find your <em>food spot</em>
              </h2>
              <p className="section-sub">Drop by our counter or place your order directly on WhatsApp.</p>
            </div>
          </div>

          <div className="contact-grid">
            <div className="contact-card">
              <span className="contact-icon">
                <MapPin size={20} />
              </span>
              <div>
                <h3>Visit Us</h3>
                <p>{SHOP_ADDRESS}</p>
              </div>
            </div>

            <div className="contact-card">
              <span className="contact-icon">
                <Phone size={20} />
              </span>
              <div>
                <h3>Call / WhatsApp</h3>
                <p>
                  <a href={`https://wa.me/${waNumber}`} target="_blank" rel="noopener noreferrer">
                    {SHOP_PHONE}
                  </a>
                </p>
              </div>
            </div>

            <div className="contact-card">
              <span className="contact-icon">
                <Clock size={20} />
              </span>
              <div>
                <h3>Opening Hours</h3>
                <p>{SHOP_HOURS}</p>
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* 10. Professional Footer */}
      <footer className="site-footer">
        <div className="footer-grid">
          <div className="footer-col">
            <BrandLogo light />
            <p className="footer-desc">
              Freshly prepared Indo-Chinese chowmein, kathi rolls, hot soups and specials in Pundag, Ranchi.
            </p>
            <a
              className="wa-footer-btn"
              href={`https://wa.me/${waNumber}?text=${encodeURIComponent('Hello Nikhil Food Hub!')}`}
              target="_blank"
              rel="noopener noreferrer"
            >
              <MessageCircle size={16} /> Chat on WhatsApp
            </a>
          </div>

          <div className="footer-col">
            <h4>Quick Links</h4>
            <ul>
              {NAV_LINKS.map(link => (
                <li key={`foot-${link.id}`}>
                  <a href={`#${link.id}`}>{link.label}</a>
                </li>
              ))}
            </ul>
          </div>

          <div className="footer-col">
            <h4>Menu Categories</h4>
            <ul>
              {categories
                .filter(c => c !== 'All')
                .map(cat => (
                  <li key={`fcat-${cat}`}>
                    <button type="button" onClick={() => selectCategoryAndScroll(cat)}>
                      {cat}
                    </button>
                  </li>
                ))}
            </ul>
          </div>

          <div className="footer-col">
            <h4>Contact &amp; Location</h4>
            <p>{SHOP_ADDRESS}</p>
            <p>Phone: {SHOP_PHONE}</p>
            <p>Hours: {SHOP_HOURS}</p>
          </div>
        </div>

        <div className="footer-bottom">
          <p>© {new Date().getFullYear()} Nikhil Food Hub. All rights reserved.</p>
          <a href="#home" className="back-top">
            Back to top ↑
          </a>
        </div>
      </footer>

      {/* 6. Premium Slide-in Shopping Cart */}
      {cartOpen && (
        <div className="drawer-backdrop" onClick={() => setCartOpen(false)} role="presentation">
          <aside
            className="cart-drawer"
            onClick={e => e.stopPropagation()}
            aria-label="Shopping cart"
          >
            <div className="drawer-head">
              <div>
                <span className="eyebrow">YOUR ORDER</span>
                <h2>
                  Your Cart <span>({count})</span>
                </h2>
              </div>
              <button
                type="button"
                className="close-btn"
                onClick={() => setCartOpen(false)}
                aria-label="Close cart"
              >
                <X size={18} />
              </button>
            </div>

            {cartItems.length === 0 ? (
              <div className="empty-cart">
                <div className="empty-icon" aria-hidden="true">
                  <ShoppingBag size={36} />
                </div>
                <h3>Your cart is empty</h3>
                <p>Explore our freshly cooked Chowmein, Rolls, Soups and Specials to get started.</p>
                <button
                  type="button"
                  className="primary-btn"
                  onClick={() => {
                    setCartOpen(false);
                    selectCategoryAndScroll('All');
                  }}
                >
                  Browse Menu <ArrowRight size={16} />
                </button>
              </div>
            ) : (
              <>
                <div className="cart-lines">
                  {cartItems.map(item => (
                    <div className="cart-line" key={item.id}>
                      <DishVisual item={item} className="cart-thumb" />
                      <div className="cart-line-info">
                        <b>{item.name}</b>
                        <small>{item.price == null ? 'Price TBC' : `₹${item.price} each`}</small>
                        <div className="quantity">
                          <button
                            type="button"
                            onClick={() => updateQty(item.id, -1)}
                            aria-label={`Decrease ${item.name} quantity`}
                          >
                            <Minus size={13} />
                          </button>
                          <b>{cart[item.id]}</b>
                          <button
                            type="button"
                            onClick={() => updateQty(item.id, 1)}
                            aria-label={`Increase ${item.name} quantity`}
                          >
                            <Plus size={13} />
                          </button>
                        </div>
                      </div>
                      <div className="cart-line-right">
                        <strong>{item.price == null ? 'TBC' : `₹${item.price * cart[item.id]}`}</strong>
                        <button
                          type="button"
                          className="remove-item"
                          onClick={() => removeItem(item.id)}
                          aria-label={`Remove ${item.name}`}
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>

                <div className="cart-summary">
                  <div className="summary-row">
                    <span>Subtotal</span>
                    <span>₹{subtotal}</span>
                  </div>
                  <div className="summary-row grand">
                    <span>Grand Total</span>
                    <strong>₹{subtotal}</strong>
                  </div>
                  {hasTbcItem && (
                    <p className="cart-disclaimer">
                      Pakora is not included in the total until its price is confirmed with the shop.
                    </p>
                  )}
                </div>

                <label className="field-label">
                  Your Name
                  <input
                    value={customerName}
                    onChange={e => setCustomerName(e.target.value)}
                    placeholder="Enter your name"
                  />
                </label>
                <label className="field-label">
                  Delivery Address
                  <input
                    value={customerAddress}
                    onChange={e => setCustomerAddress(e.target.value)}
                    placeholder="Enter delivery address"
                  />
                </label>

                <button type="button" className="checkout-btn" onClick={placeOrder}>
                  Order on WhatsApp <ArrowRight size={18} />
                </button>
                <p className="checkout-help">Your order summary will open in WhatsApp for confirmation.</p>
              </>
            )}
          </aside>
        </div>
      )}
    </>
  );
}

createRoot(document.getElementById('root')).render(<App />);
