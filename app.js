/* === CART MANAGEMENT === */
const cart = {
  items: JSON.parse(localStorage.getItem('ha_cart') || '[]'),
  save() { localStorage.setItem('ha_cart', JSON.stringify(this.items)); this.updateUI(); },
  add(id, qty = 1) {
    const existing = this.items.find(i => i.id === id);
    if (existing) existing.qty += qty;
    else this.items.push({ id, qty });
    this.save();
  },
  remove(id) { this.items = this.items.filter(i => i.id !== id); this.save(); },
  updateQty(id, qty) {
    if (qty <= 0) return this.remove(id);
    const item = this.items.find(i => i.id === id);
    if (item) item.qty = qty;
    this.save();
  },
  getTotal() {
    return this.items.reduce((sum, i) => {
      const p = PRODUCTS.find(pr => pr.id === i.id);
      return sum + (p ? p.price * i.qty : 0);
    }, 0);
  },
  getCount() { return this.items.reduce((s, i) => s + i.qty, 0); },
  clear() { this.items = []; this.save(); },
  updateUI() {
    const badge = document.getElementById('cartBadge');
    const count = this.getCount();
    if (badge) {
      badge.textContent = count;
      badge.classList.toggle('visible', count > 0);
    }
    this.renderDrawer();
  },
  renderDrawer() {
    const container = document.getElementById('cdItems');
    const totalEl = document.getElementById('cdTotal');
    const footerEl = document.getElementById('cdFooter');
    if (!container) return;
    if (this.items.length === 0) {
      container.innerHTML = '<div class="cd-empty"><p>Your cart is empty</p><p style="margin-top:8px"><a href="#/shop" style="color:var(--accent);text-decoration:underline" onclick="closeDrawer()">Continue Shopping</a></p></div>';
      footerEl.style.display = 'none';
      return;
    }
    footerEl.style.display = 'block';
    container.innerHTML = this.items.map(i => {
      const p = PRODUCTS.find(pr => pr.id === i.id);
      if (!p) return '';
      return `<div class="cd-item"><div class="cd-item-img"><img src="${p.image}" alt="${p.name}"></div><div class="cd-item-info"><h4>${p.name}</h4><div class="cd-price">₹${(p.price * i.qty).toLocaleString()}</div><div class="cd-item-qty"><button onclick="cart.updateQty(${p.id},${i.qty-1})">−</button><span>${i.qty}</span><button onclick="cart.updateQty(${p.id},${i.qty+1})">+</button></div><div class="cd-remove" onclick="cart.remove(${p.id})">Remove</div></div></div>`;
    }).join('');
    totalEl.textContent = '₹' + this.getTotal().toLocaleString();
  }
};

/* === DRAWER & MODAL CONTROLS === */
function openDrawer() {
  document.getElementById('cartDrawer').classList.add('open');
  document.getElementById('overlay').classList.add('open');
  cart.renderDrawer();
}
function closeDrawer() {
  document.getElementById('cartDrawer').classList.remove('open');
  document.getElementById('overlay').classList.remove('open');
}
function openSearch() {
  document.getElementById('searchModal').classList.add('open');
  setTimeout(() => document.getElementById('searchInput').focus(), 100);
}
function closeSearch() {
  document.getElementById('searchModal').classList.remove('open');
  document.getElementById('searchInput').value = '';
  document.getElementById('searchResults').innerHTML = '';
}

document.getElementById('cartBtn').onclick = openDrawer;
document.getElementById('cdClose').onclick = closeDrawer;
document.getElementById('overlay').onclick = closeDrawer;
document.getElementById('searchBtn').onclick = openSearch;
document.getElementById('searchModal').onclick = e => { if (e.target === e.currentTarget) closeSearch(); };
document.getElementById('cdCheckout').onclick = () => { closeDrawer(); location.hash = '#/checkout'; };
document.getElementById('searchInput').oninput = e => {
  const q = e.target.value.toLowerCase();
  const results = document.getElementById('searchResults');
  if (!q) { results.innerHTML = ''; return; }
  const matches = PRODUCTS.filter(p => p.name.toLowerCase().includes(q) || p.subtitle.toLowerCase().includes(q));
  results.innerHTML = matches.length ? matches.map(p => `<div class="search-result-item" onclick="closeSearch();location.hash='#/product/${p.id}'"><div style="width:48px;height:48px;border-radius:4px;overflow:hidden;background:var(--bg-alt)"><img src="${p.image}" style="width:100%;height:100%;object-fit:cover"></div><div><div style="font-size:14px;font-weight:500">${p.name}</div><div style="font-size:12px;color:var(--text-light)">₹${p.price.toLocaleString()}</div></div></div>`).join('') : '<p style="padding:16px 0;color:var(--text-light);font-size:13px">No products found</p>';
};

/* === MOBILE MENU === */
const mobileBtn = document.getElementById('mobileMenuBtn');
const mobileNav = document.getElementById('mobileNav');
if (mobileBtn) mobileBtn.onclick = () => mobileNav.classList.toggle('open');
/* === PRODUCT DATA === */
const PRODUCTS = [
  { id:1, name:'Pure Shilajit Resin', subtitle:'Authentic Himalayan Sourcing', price:2499, category:'resin', image:'images/product-1.png', badge:'Bestseller', rating:4.9, reviews:127, weight:'30g',
    desc:'Hand-harvested from altitudes above 16,000 feet in the Himalayas. Our pure resin undergoes a 60-day sun-drying process to concentrate over 85 minerals and fulvic acid.',
    ingredients:'100% Pure Himalayan Shilajit Resin. No additives, fillers, or preservatives. Contains naturally occurring fulvic acid, humic acid, and 85+ trace minerals.',
    usage:'Dissolve a pea-sized portion (300-500mg) in warm water, milk, or tea. Take once daily, preferably in the morning. Allow 2-3 weeks for full benefits.' },
  { id:2, name:'Himalayan Shilajit Capsules', subtitle:'Daily Vitality Maintenance', price:1899, category:'capsules', image:'images/product-2.png', badge:'', rating:4.8, reviews:89, weight:'60 capsules',
    desc:'Our convenient capsule form delivers standardized 500mg of purified Shilajit extract per serving. Perfect for those who prefer a precise, travel-friendly option.',
    ingredients:'Purified Shilajit Extract (500mg), Vegetable Cellulose Capsule, Organic Rice Flour. Standardized to 50% Fulvic Acid.',
    usage:'Take 1-2 capsules daily with water or as directed by a healthcare professional. Best taken with meals.' },
  { id:3, name:'Shilajit Ritual Set', subtitle:'Complete Alchemy Experience', price:4999, category:'sets', image:'images/product-3.png', badge:'Limited', rating:5.0, reviews:43, weight:'Complete Set',
    desc:'A curated collection for the discerning wellness practitioner. Includes our signature resin, handcrafted dosing tool, ceramic mixing bowl, and a detailed guidebook.',
    ingredients:'Pure Shilajit Resin (30g), Brass Dosing Spoon, Ceramic Mixing Bowl, Linen Pouch, Ritual Guidebook.',
    usage:'Follow the included guidebook for traditional preparation methods and daily rituals.' },
  { id:4, name:'Shilajit Gold Blend', subtitle:'Enhanced with 24K Gold Flakes', price:3299, category:'resin', image:'images/product-4.png', badge:'Premium', rating:4.9, reviews:67, weight:'25g',
    desc:'Our most luxurious formulation. Pure Shilajit infused with edible 24K gold flakes and saffron. An ancient Ayurvedic combination for peak vitality.',
    ingredients:'Pure Shilajit Resin, 24K Edible Gold Flakes, Kashmir Saffron Extract. No artificial additives.',
    usage:'Dissolve a small portion in warm milk with a pinch of saffron. Take once daily for optimal results.' },
  { id:5, name:'Shilajit Tincture', subtitle:'Liquid Extract for Fast Absorption', price:1499, category:'liquid', image:'images/product-5.png', badge:'New', rating:4.7, reviews:34, weight:'50ml',
    desc:'A highly bioavailable liquid extract for rapid absorption. Simply add drops to your beverage of choice. Ideal for those new to Shilajit.',
    ingredients:'Purified Shilajit Extract, Distilled Water, Vegetable Glycerin. Standardized to 40% Fulvic Acid.',
    usage:'Add 10-15 drops to water, juice, or tea. Take 1-2 times daily. Shake well before use.' },
  { id:6, name:'Shilajit Discovery Kit', subtitle:'Starter Collection for New Users', price:5999, category:'sets', image:'images/product-4.png', badge:'Gift', rating:4.8, reviews:56, weight:'Full Kit',
    desc:'The perfect introduction to the world of Shilajit. Includes sample sizes of our top products, an educational booklet, and a premium gift box.',
    ingredients:'Shilajit Resin Sample (10g), Capsules (14ct), Tincture Sample (15ml), Welcome Booklet, Gift Box.',
    usage:'Start with the tincture for ease, then explore the resin and capsules. Refer to the included booklet.' }
];

const ARTICLES = [
  { id:1, title:'The Ancient Origins of Shilajit', tag:'History', excerpt:'Tracing 3,000 years of traditional use across Himalayan civilizations.', date:'Apr 2026' },
  { id:2, title:'Understanding Fulvic Acid', tag:'Science', excerpt:'How this powerful compound enhances nutrient absorption at the cellular level.', date:'Mar 2026' },
  { id:3, title:'Morning Rituals for Vitality', tag:'Wellness', excerpt:'Building a mindful morning practice with adaptogenic supplements.', date:'Feb 2026' }
];
/* === PAGE RENDERERS === */
function renderShop() {
  const app = document.getElementById('app');
  app.innerHTML = `
    <section class="hero">
      <h1>Collected with Intent</h1>
      <p>Explore our curated selection of rare, mineral-rich formulations sourced directly from high-altitude Himalayan peaks.</p>
    </section>
    <div class="filter-bar">
      <div class="filter-left">
        <span>COLLECTION:</span>
        <select id="catFilter" onchange="applyFilters()">
          <option value="all">All Products</option>
          <option value="resin">Resin</option>
          <option value="capsules">Capsules</option>
          <option value="sets">Gift Sets</option>
          <option value="liquid">Tinctures</option>
        </select>
      </div>
      <div>
        <span>SORT BY: </span>
        <select id="sortFilter" onchange="applyFilters()">
          <option value="featured">Featured</option>
          <option value="price-asc">Price: Low to High</option>
          <option value="price-desc">Price: High to Low</option>
          <option value="rating">Top Rated</option>
        </select>
      </div>
    </div>
    <div class="products-grid" id="productsGrid"></div>`;
  applyFilters();
}

function applyFilters() {
  const cat = document.getElementById('catFilter')?.value || 'all';
  const sort = document.getElementById('sortFilter')?.value || 'featured';
  let items = cat === 'all' ? [...PRODUCTS] : PRODUCTS.filter(p => p.category === cat);
  if (sort === 'price-asc') items.sort((a,b) => a.price - b.price);
  else if (sort === 'price-desc') items.sort((a,b) => b.price - a.price);
  else if (sort === 'rating') items.sort((a,b) => b.rating - a.rating);
  const grid = document.getElementById('productsGrid');
  if (grid) grid.innerHTML = items.map(p => `
    <div class="product-card fade-in" onclick="location.hash='#/product/${p.id}'">
      <div class="product-img-wrap">
        <img src="${p.image}" alt="${p.name}" loading="lazy">
        ${p.badge ? `<span class="product-badge">${p.badge}</span>` : ''}
      </div>
      <h3>${p.name}</h3>
      <div class="subtitle">${p.subtitle}</div>
      <div class="price">₹${p.price.toLocaleString()}</div>
    </div>`).join('');
}

function renderProduct(id) {
  const p = PRODUCTS.find(pr => pr.id === parseInt(id));
  if (!p) return renderShop();
  const app = document.getElementById('app');
  app.innerHTML = `
    <div class="product-detail fade-in">
      <div class="pd-image"><img src="${p.image}" alt="${p.name}"></div>
      <div class="pd-info">
        <div class="breadcrumb"><a href="#/shop">Shop</a> / ${p.name}</div>
        <h1>${p.name}</h1>
        <div class="pd-subtitle">${p.subtitle} · ${p.weight}</div>
        <div class="rating">${'★'.repeat(Math.floor(p.rating))}${'☆'.repeat(5-Math.floor(p.rating))} <span style="color:var(--text-light)">${p.rating} (${p.reviews} reviews)</span></div>
        <div class="pd-price">₹${p.price.toLocaleString()}</div>
        <div class="pd-desc">${p.desc}</div>
        <div class="qty-row">
          <div class="qty-control">
            <button onclick="changeDetailQty(-1)">−</button>
            <span id="detailQty">1</span>
            <button onclick="changeDetailQty(1)">+</button>
          </div>
        </div>
        <button class="btn-primary" onclick="addFromDetail(${p.id})">Add to Cart</button>
        <button class="btn-outline" onclick="cart.add(${p.id},parseInt(document.getElementById('detailQty').textContent));location.hash='#/checkout'">Buy Now</button>
        <div class="pd-tabs">
          <div class="pd-tab-nav">
            <button class="pd-tab-btn active" onclick="switchTab(this,0)">Description</button>
            <button class="pd-tab-btn" onclick="switchTab(this,1)">Ingredients</button>
            <button class="pd-tab-btn" onclick="switchTab(this,2)">How to Use</button>
          </div>
          <div class="pd-tab-content" id="tabContent">${p.desc}</div>
        </div>
      </div>
    </div>`;
  window._tabData = [p.desc, p.ingredients, p.usage];
}

function changeDetailQty(d) {
  const el = document.getElementById('detailQty');
  const v = Math.max(1, parseInt(el.textContent) + d);
  el.textContent = v;
}

function addFromDetail(id) {
  const qty = parseInt(document.getElementById('detailQty').textContent);
  cart.add(id, qty);
  openDrawer();
}

function switchTab(btn, idx) {
  document.querySelectorAll('.pd-tab-btn').forEach(b => b.classList.remove('active'));
  btn.classList.add('active');
  document.getElementById('tabContent').textContent = window._tabData[idx];
}

function renderHeritage() {
  document.getElementById('app').innerHTML = `
    <div class="page-hero"><h1>Our Heritage</h1><p>A journey spanning millennia, from ancient Ayurvedic wisdom to modern wellness. We honor tradition while embracing the rigor of contemporary science.</p></div>
    <div class="split-section">
      <div><h2 style="font-family:var(--font-h);font-size:32px;margin-bottom:16px">From the Roof of the World</h2><p style="color:var(--text-light);font-size:13px;line-height:1.9">Our Shilajit is sourced exclusively from the Gilgit-Baltistan and Ladakh regions, at altitudes between 16,000 and 18,000 feet. These remote locations, accessible only during brief summer months, yield the purest mineral deposits formed over millions of years.</p><p style="color:var(--text-light);font-size:13px;line-height:1.9;margin-top:12px">Each batch is hand-collected by experienced local harvesters who have inherited this knowledge through generations. We maintain direct relationships with these communities, ensuring fair compensation and sustainable practices.</p></div>
      <div class="split-img" style="background:linear-gradient(135deg,#d4c5a9,#8b7355);display:flex;align-items:center;justify-content:center;color:#fff;font-family:var(--font-h);font-size:24px;font-style:italic">⛰️ Himalayan Peaks</div>
    </div>
    <div class="split-section reverse">
      <div><h2 style="font-family:var(--font-h);font-size:32px;margin-bottom:16px">Ancient Wisdom, Modern Standards</h2><p style="color:var(--text-light);font-size:13px;line-height:1.9">Referenced in the Charaka Samhita over 3,000 years ago, Shilajit was described as the "conqueror of mountains and destroyer of weakness." Ancient practitioners recognized its extraordinary ability to rejuvenate the body.</p><p style="color:var(--text-light);font-size:13px;line-height:1.9;margin-top:12px">Today, we subject every batch to rigorous third-party testing — heavy metals screening, microbial analysis, and fulvic acid quantification — ensuring safety without compromising the compound's natural integrity.</p></div>
      <div class="split-img" style="background:linear-gradient(135deg,#a0937d,#6b5d4f);display:flex;align-items:center;justify-content:center;color:#fff;font-family:var(--font-h);font-size:24px;font-style:italic">📜 Ancient Texts</div>
    </div>
    <div class="content-section" style="text-align:center"><h2>Our Journey</h2></div>
    <div class="timeline">
      <div class="timeline-item"><div class="timeline-year">2018</div><div class="timeline-text"><h3>The Expedition</h3><p>Our founder's first trek to the high Himalayas sparked a mission to bring authentic Shilajit to the world.</p></div></div>
      <div class="timeline-item"><div class="timeline-year">2019</div><div class="timeline-text"><h3>Community Partnerships</h3><p>Established direct sourcing relationships with harvesting communities in Ladakh and Gilgit-Baltistan.</p></div></div>
      <div class="timeline-item"><div class="timeline-year">2021</div><div class="timeline-text"><h3>Lab Certification</h3><p>Achieved ISO-certified lab testing protocols, setting new industry standards for purity verification.</p></div></div>
      <div class="timeline-item"><div class="timeline-year">2024</div><div class="timeline-text"><h3>Global Reach</h3><p>Now serving wellness seekers across 30+ countries with our curated range of Shilajit formulations.</p></div></div>
    </div>`;
}

function renderScience() {
  document.getElementById('app').innerHTML = `
    <div class="page-hero"><h1>The Science</h1><p>Every claim we make is backed by peer-reviewed research and centuries of traditional evidence. Explore the compounds that make Shilajit extraordinary.</p></div>
    <div class="stats-row fade-in">
      <div class="stat-item"><div class="stat-num">85+</div><div class="stat-label">Trace Minerals</div></div>
      <div class="stat-item"><div class="stat-num">60%</div><div class="stat-label">Fulvic Acid</div></div>
      <div class="stat-item"><div class="stat-num">3000+</div><div class="stat-label">Years of Use</div></div>
      <div class="stat-item"><div class="stat-num">200+</div><div class="stat-label">Studies Published</div></div>
    </div>
    <div class="content-section"><h2>Key Compounds</h2><div class="benefits-grid">
      <div class="benefit-card"><div class="benefit-icon">🧬</div><h3>Fulvic Acid</h3><p>A powerful electrolyte that enhances cellular nutrient absorption and acts as a potent antioxidant, neutralizing free radicals.</p></div>
      <div class="benefit-card"><div class="benefit-icon">⚡</div><h3>Humic Acid</h3><p>Supports gut health and immune function. Binds to toxins and heavy metals, facilitating their safe elimination from the body.</p></div>
      <div class="benefit-card"><div class="benefit-icon">🔬</div><h3>DBPs</h3><p>Dibenzo-alpha-pyrones protect mitochondrial function, directly supporting cellular energy production and cognitive performance.</p></div>
      <div class="benefit-card"><div class="benefit-icon">💪</div><h3>Trace Minerals</h3><p>Iron, zinc, magnesium, and 80+ minerals in ionic form — the most bioavailable state for human absorption.</p></div>
      <div class="benefit-card"><div class="benefit-icon">🧠</div><h3>Cognitive Support</h3><p>Research shows fulvic acid may prevent tau protein aggregation, a key factor in neurodegenerative conditions.</p></div>
      <div class="benefit-card"><div class="benefit-icon">❤️</div><h3>Heart Health</h3><p>Studies indicate Shilajit may help regulate blood lipid profiles, supporting cardiovascular wellness over time.</p></div>
    </div></div>
    <div class="content-section" style="background:var(--bg-alt);max-width:100%;margin:0"><div style="max-width:var(--max-w);margin:0 auto"><h2>Published Research</h2>
      <div style="display:flex;flex-direction:column;gap:16px">
        <div style="padding:20px;background:#fff;border-radius:8px;border:1px solid var(--border)"><h3 style="font-family:var(--font-h);font-size:18px;margin-bottom:4px">Journal of Ethnopharmacology (2019)</h3><p style="font-size:12px;color:var(--text-light)">"Shilajit supplementation showed significant improvement in testosterone levels and fatigue resistance in healthy volunteers."</p></div>
        <div style="padding:20px;background:#fff;border-radius:8px;border:1px solid var(--border)"><h3 style="font-family:var(--font-h);font-size:18px;margin-bottom:4px">Andrologia (2015)</h3><p style="font-size:12px;color:var(--text-light)">"Purified Shilajit supplementation for 90 days showed significant increases in total testosterone, free testosterone, and DHEA."</p></div>
        <div style="padding:20px;background:#fff;border-radius:8px;border:1px solid var(--border)"><h3 style="font-family:var(--font-h);font-size:18px;margin-bottom:4px">International Journal of Alzheimer\'s Disease (2012)</h3><p style="font-size:12px;color:var(--text-light)">"Fulvic acid, a key component of Shilajit, has shown potential in preventing abnormal tau protein aggregation."</p></div>
      </div>
    </div></div>`;
}

function renderJournal() {
  document.getElementById('app').innerHTML = `
    <div class="page-hero"><h1>The Journal</h1><p>Insights on wellness, ancient wisdom, and the science behind our formulations.</p></div>
    <div class="journal-grid">${ARTICLES.map(a => `
      <div class="journal-card fade-in">
        <div class="journal-img" style="background:linear-gradient(135deg,#c9a96e22,#faf8f5);display:flex;align-items:center;justify-content:center;font-size:48px">${a.tag==='History'?'📜':a.tag==='Science'?'🔬':'🌿'}</div>
        <div class="tag">${a.tag}</div>
        <h3>${a.title}</h3>
        <p>${a.excerpt}</p>
        <p style="font-size:11px;color:var(--text-light);margin-top:8px">${a.date}</p>
      </div>`).join('')}
    </div>`;
}
/* === CART & CHECKOUT PAGES === */
function renderCartPage() {
  const app = document.getElementById('app');
  if (cart.items.length === 0) {
    app.innerHTML = `<div class="confirmation fade-in"><div class="check-circle" style="background:var(--border);font-size:28px">🛒</div><h1>Your Cart is Empty</h1><p>Looks like you haven't added any products yet.</p><a href="#/shop"><button class="btn-primary" style="max-width:280px;margin:0 auto">Browse Products</button></a></div>`;
    return;
  }
  app.innerHTML = `
    <div class="cart-page fade-in"><h1>Shopping Cart</h1>
      <table class="cart-table"><thead><tr><th style="width:50%">Product</th><th>Price</th><th>Quantity</th><th>Total</th><th></th></tr></thead>
        <tbody>${cart.items.map(i => {
          const p = PRODUCTS.find(pr => pr.id === i.id); if(!p)return '';
          return `<tr><td><div class="ct-product"><div class="ct-img"><img src="${p.image}" alt="${p.name}"></div><div><div class="ct-name">${p.name}</div><div style="font-size:11px;color:var(--text-light)">${p.subtitle}</div></div></div></td><td>₹${p.price.toLocaleString()}</td><td><div class="qty-control"><button onclick="cart.updateQty(${p.id},${i.qty-1});renderCartPage()">−</button><span>${i.qty}</span><button onclick="cart.updateQty(${p.id},${i.qty+1});renderCartPage()">+</button></div></td><td style="font-weight:500">₹${(p.price*i.qty).toLocaleString()}</td><td><span class="cd-remove" onclick="cart.remove(${p.id});renderCartPage()">Remove</span></td></tr>`;
        }).join('')}</tbody></table>
      <div class="cart-summary"><div class="cart-summary-box">
        <div class="cs-row"><span>Subtotal</span><span>₹${cart.getTotal().toLocaleString()}</span></div>
        <div class="cs-row"><span>Shipping</span><span>${cart.getTotal()>=2000?'Free':'₹199'}</span></div>
        <div class="cs-total"><span>Total</span><span>₹${(cart.getTotal()+(cart.getTotal()>=2000?0:199)).toLocaleString()}</span></div>
        <a href="#/checkout"><button class="btn-primary">Proceed to Checkout</button></a>
        <a href="#/shop"><button class="btn-outline">Continue Shopping</button></a>
      </div></div>
    </div>`;
}

function renderCheckout() {
  if (cart.items.length === 0) { location.hash = '#/shop'; return; }
  const shipping = cart.getTotal() >= 2000 ? 0 : 199;
  const total = cart.getTotal() + shipping;
  document.getElementById('app').innerHTML = `
    <div class="checkout-page fade-in"><h1>Checkout</h1>
      <div class="form-section">
        <h2>Contact Information</h2>
        <div class="form-grid">
          <div class="form-group"><label>First Name *</label><input type="text" id="fname" required></div>
          <div class="form-group"><label>Last Name *</label><input type="text" id="lname" required></div>
          <div class="form-group full"><label>Email *</label><input type="email" id="email" required></div>
          <div class="form-group full"><label>Phone *</label><input type="tel" id="phone" required></div>
        </div>
        <h2>Shipping Address</h2>
        <div class="form-grid">
          <div class="form-group full"><label>Address *</label><input type="text" id="address" required></div>
          <div class="form-group"><label>City *</label><input type="text" id="city" required></div>
          <div class="form-group"><label>State *</label><input type="text" id="state" required></div>
          <div class="form-group"><label>PIN Code *</label><input type="text" id="pin" required maxlength="6"></div>
          <div class="form-group"><label>Country</label><input type="text" id="country" value="India" readonly></div>
        </div>
        <h2>Payment Method</h2>
        <div class="payment-methods">
          <button class="pm-btn active" onclick="switchPayment(this,'card')">Credit Card</button>
          <button class="pm-btn" onclick="switchPayment(this,'upi')">UPI</button>
          <button class="pm-btn" onclick="switchPayment(this,'cod')">Cash on Delivery</button>
        </div>
        <div id="paymentFields">
          <div class="form-grid">
            <div class="form-group full"><label>Card Number *</label><input type="text" id="cardNum" placeholder="1234 5678 9012 3456" maxlength="19" oninput="formatCard(this)"></div>
            <div class="form-group"><label>Expiry Date *</label><input type="text" id="cardExp" placeholder="MM/YY" maxlength="5" oninput="formatExpiry(this)"></div>
            <div class="form-group"><label>CVV *</label><input type="text" id="cardCvv" placeholder="123" maxlength="3"></div>
            <div class="form-group full"><label>Name on Card *</label><input type="text" id="cardName"></div>
          </div>
        </div>
        <button class="btn-primary" style="margin-top:24px" onclick="processOrder()">Place Order — ₹${total.toLocaleString()}</button>
      </div>
      <div class="order-summary">
        <h2>Order Summary</h2>
        ${cart.items.map(i => { const p = PRODUCTS.find(pr=>pr.id===i.id); if(!p)return '';
          return `<div class="os-item"><div class="os-item-img"><img src="${p.image}" alt="${p.name}"></div><div class="os-item-info"><h4>${p.name}</h4><div class="os-qty">Qty: ${i.qty}</div></div><div class="os-item-price">₹${(p.price*i.qty).toLocaleString()}</div></div>`;
        }).join('')}
        <div style="margin-top:16px;padding-top:16px;border-top:1px solid var(--border)">
          <div class="cs-row" style="display:flex;justify-content:space-between;margin-bottom:8px;font-size:13px"><span>Subtotal</span><span>₹${cart.getTotal().toLocaleString()}</span></div>
          <div class="cs-row" style="display:flex;justify-content:space-between;margin-bottom:8px;font-size:13px"><span>Shipping</span><span>${shipping===0?'Free':'₹'+shipping}</span></div>
          <div style="display:flex;justify-content:space-between;padding-top:12px;border-top:1px solid var(--border);font-weight:600;font-size:15px"><span>Total</span><span>₹${total.toLocaleString()}</span></div>
        </div>
      </div>
    </div>`;
}

function switchPayment(btn, method) {
  document.querySelectorAll('.pm-btn').forEach(b => b.classList.remove('active'));
  btn.classList.add('active');
  const fields = document.getElementById('paymentFields');
  if (method === 'card') {
    fields.innerHTML = `<div class="form-grid"><div class="form-group full"><label>Card Number *</label><input type="text" id="cardNum" placeholder="1234 5678 9012 3456" maxlength="19" oninput="formatCard(this)"></div><div class="form-group"><label>Expiry Date *</label><input type="text" id="cardExp" placeholder="MM/YY" maxlength="5" oninput="formatExpiry(this)"></div><div class="form-group"><label>CVV *</label><input type="text" id="cardCvv" placeholder="123" maxlength="3"></div><div class="form-group full"><label>Name on Card *</label><input type="text" id="cardName"></div></div>`;
  } else if (method === 'upi') {
    fields.innerHTML = `<div class="form-grid"><div class="form-group full"><label>UPI ID *</label><input type="text" id="upiId" placeholder="yourname@upi"></div></div>`;
  } else {
    fields.innerHTML = `<p style="font-size:13px;color:var(--text-light);padding:16px 0">Pay with cash when your order is delivered. An additional ₹49 handling fee applies.</p>`;
  }
  window._payMethod = method;
}

function formatCard(el) { el.value = el.value.replace(/\D/g,'').replace(/(\d{4})(?=\d)/g,'$1 ').trim(); }
function formatExpiry(el) { el.value = el.value.replace(/\D/g,'').replace(/(\d{2})(?=\d)/,'$1/').substr(0,5); }

function processOrder() {
  const required = ['fname','lname','email','phone','address','city','state','pin'];
  let valid = true;
  document.querySelectorAll('.error-msg').forEach(e => e.remove());
  document.querySelectorAll('input.error').forEach(e => e.classList.remove('error'));
  required.forEach(id => {
    const el = document.getElementById(id);
    if (el && !el.value.trim()) {
      el.classList.add('error');
      el.insertAdjacentHTML('afterend','<div class="error-msg">This field is required</div>');
      valid = false;
    }
  });
  const method = window._payMethod || 'card';
  if (method === 'card') {
    ['cardNum','cardExp','cardCvv','cardName'].forEach(id => {
      const el = document.getElementById(id);
      if (el && !el.value.trim()) { el.classList.add('error'); valid = false; }
    });
  } else if (method === 'upi') {
    const el = document.getElementById('upiId');
    if (el && !el.value.includes('@')) { el.classList.add('error'); valid = false; }
  }
  if (!valid) return;
  const orderNum = 'HA-' + Math.random().toString(36).substr(2,8).toUpperCase();
  const total = cart.getTotal() + (cart.getTotal() >= 2000 ? 0 : 199) + (method==='cod'?49:0);
  window._lastOrder = { num: orderNum, total, method, items: [...cart.items] };
  cart.clear();
  location.hash = '#/confirmation';
}

function renderConfirmation() {
  const order = window._lastOrder || { num:'HA-DEMO1234', total:0, method:'card', items:[] };
  document.getElementById('app').innerHTML = `
    <div class="confirmation fade-in">
      <div class="check-circle">✓</div>
      <h1>Order Confirmed!</h1>
      <p>Thank you for your purchase. Your order <strong>${order.num}</strong> has been placed successfully.</p>
      <div class="conf-details">
        <div class="conf-row"><span>Order Number</span><span>${order.num}</span></div>
        <div class="conf-row"><span>Payment Method</span><span>${order.method === 'card' ? 'Credit Card' : order.method === 'upi' ? 'UPI' : 'Cash on Delivery'}</span></div>
        <div class="conf-row"><span>Items</span><span>${order.items.reduce((s,i)=>s+i.qty,0)} product(s)</span></div>
        <div class="conf-total"><span>Total Paid</span><span>₹${order.total.toLocaleString()}</span></div>
      </div>
      <p style="font-size:12px;color:var(--text-light)">A confirmation email has been sent. You'll receive tracking information within 24 hours.</p>
      <a href="#/shop"><button class="btn-primary" style="max-width:280px;margin:24px auto 0">Continue Shopping</button></a>
    </div>`;
}

/* === ROUTER === */
function route() {
  const hash = location.hash || '#/shop';
  const parts = hash.replace('#/','').split('/');
  const page = parts[0] || 'shop';
  // Update active nav
  document.querySelectorAll('.nav-link').forEach(l => l.classList.toggle('active', l.dataset.page === page));
  // Close mobile nav
  const mn = document.getElementById('mobileNav'); if(mn) mn.classList.remove('open');
  // Scroll to top
  window.scrollTo(0,0);
  // Render page
  switch(page) {
    case 'product': renderProduct(parts[1]); break;
    case 'heritage': renderHeritage(); break;
    case 'science': renderScience(); break;
    case 'journal': renderJournal(); break;
    case 'cart': renderCartPage(); break;
    case 'checkout': renderCheckout(); break;
    case 'confirmation': renderConfirmation(); break;
    default: renderShop();
  }
}

window._payMethod = 'card';
window.addEventListener('hashchange', route);
window.addEventListener('DOMContentLoaded', () => { cart.updateUI(); route(); });
