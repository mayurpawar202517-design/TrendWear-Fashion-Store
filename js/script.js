/**
 * TRENDWEAR - COMPLETE SYSTEM ENGINE
 * Architecture: State-driven Vanilla JS Controller
 * Features: LocalStorage Synchronization, Live Dynamic Filtering, Reactive UI Computations
 */

// --- GLOBAL PRODUCT REPOSITORY (Data Layer) ---
const PRODUCT_DATABASE = [
    { id: 1, name: "Minimalist Tailored Blazer", category: "men", price: 129.99, rating: 4.8, badge: "New", img: "https://images.unsplash.com/photo-1507679799987-c73779587ccf?auto=format&fit=crop&w=600&q=80" },
    { id: 2, name: "Boho Floral Summer Midi", category: "women", price: 89.50, rating: 4.6, badge: "Trending", img: "https://images.unsplash.com/photo-1595777457583-95e059d581b8?auto=format&fit=crop&w=600&q=80" },
    { id: 3, name: "Urban Tech Chunky Sneakers", category: "footwear", price: 145.00, rating: 4.9, badge: "Best Seller", img: "https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=600&q=80" },
    { id: 4, name: "Classic Vegan Leather Tote", category: "accessories", price: 75.00, rating: 4.4, badge: "New", img: "https://images.unsplash.com/photo-1584917865442-de89df76afd3?auto=format&fit=crop&w=600&q=80" },
    { id: 5, name: "Premium Suede Chelsea Boots", category: "footwear", price: 180.00, rating: 4.7, badge: "Trending", img: "https://images.unsplash.com/photo-1638247025967-b4e38f68931a?auto=format&fit=crop&w=600&q=80" },
    { id: 6, name: "Over-sized Heavyweight Hoodie", category: "men", price: 65.00, rating: 4.5, badge: "Best Seller", img: "https://images.unsplash.com/photo-1556905055-8f358a7a47b2?auto=format&fit=crop&w=600&q=80" },
    { id: 7, name: "Silk Slip Cocktail Dress", category: "women", price: 110.00, rating: 4.8, badge: "New", img: "https://images.unsplash.com/photo-1496747611176-843222e1e57c?auto=format&fit=crop&w=600&q=80" },
    { id: 8, name: "Aviator Gradient Sunglasses", category: "accessories", price: 45.00, rating: 4.3, badge: "Trending", img: "https://images.unsplash.com/photo-1511499767150-a48a237f0083?auto=format&fit=crop&w=600&q=80" }
];

// --- APP STATE CONTROLLER ---
let cart = JSON.parse(localStorage.getItem('trendwear_cart')) || [];

document.addEventListener('DOMContentLoaded', () => {
    initGlobalFeatures();
    updateCartNavigationUi();
    
    // Route execution based on DOM context
    if(document.getElementById('featured-products-container')) renderHomeProducts();
    if(document.getElementById('catalog-grid')) initCatalogEngine();
    if(document.getElementById('cart-page-wrapper')) renderCartPage();
    if(document.getElementById('checkout-page-wrapper')) renderCheckoutPage();
    if(document.getElementById('login-form')) initLoginForm();
});

// --- GLOBAL APPLICATION FEATURES ---
function initGlobalFeatures() {
    // Inject Theme Engine UI Element dynamically if not present
    if (!document.querySelector('.theme-toggle')) {
        const toggleBtn = document.createElement('div');
        toggleBtn.className = 'theme-toggle';
        toggleBtn.innerHTML = '<i class="fas fa-moon"></i>';
        document.body.appendChild(toggleBtn);
        
        toggleBtn.addEventListener('click', () => {
            const currentTheme = document.documentElement.getAttribute('data-theme');
            const targetTheme = currentTheme === 'dark' ? 'light' : 'dark';
            document.documentElement.setAttribute('data-theme', targetTheme);
            toggleBtn.innerHTML = targetTheme === 'dark' ? '<i class="fas fa-sun"></i>' : '<i class="fas fa-moon"></i>';
        });
    }

    // Scroll Management & Back To Top Action
    const btt = document.createElement('div');
    btt.className = 'back-to-top';
    btt.innerHTML = '<i class="fas fa-arrow-up"></i>';
    document.body.appendChild(btt);

    window.addEventListener('scroll', () => {
        btt.style.display = window.scrollY > 400 ? 'flex' : 'none';
    });
    btt.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));
}

// --- STATE REDUCERS & STORAGE SYNCHRONIZATION ---
function syncCartState() {
    localStorage.setItem('trendwear_cart', JSON.stringify(cart));
    updateCartNavigationUi();
}

function updateCartNavigationUi() {
    const counts = cart.reduce((acc, item) => acc + item.quantity, 0);
    document.querySelectorAll('.cart-badge').forEach(badge => badge.textContent = counts);
}

function addToCart(productId) {
    const item = PRODUCT_DATABASE.find(p => p.id === productId);
    const existing = cart.find(c => c.id === productId);
    
    if(existing) {
        existing.quantity += 1;
    } else {
        cart.push({ ...item, quantity: 1 });
    }
    syncCartState();
    showToastNotification(`${item.name} added to shopping cart!`);
}

function showToastNotification(message) {
    const toast = document.createElement('div');
    toast.className = 'glass-card text-white p-3 position-fixed border-0';
    toast.style.cssText = `bottom:30px; right:30px; background:rgba(0,0,0,0.85); z-index:9999; border-radius:4px; font-size:0.9rem; letter-spacing:0.5px;`;
    toast.textContent = message;
    document.body.appendChild(toast);
    setTimeout(() => toast.remove(), 2500);
}

// --- COMPONENT RENDERERS ---

// Home Page Module
function renderHomeProducts() {
    const container = document.getElementById('featured-products-container');
    container.innerHTML = PRODUCT_DATABASE.slice(0, 4).map(p => generateProductCardMarkup(p)).join('');
}

// Catalog/Products Page Module
function initCatalogEngine() {
    const grid = document.getElementById('catalog-grid');
    const searchInput = document.getElementById('search-input');
    const categoryFilter = document.getElementById('category-filter');
    const sortingSelect = document.getElementById('sorting-select');

    function executeFilterSortPipeline() {
        let items = [...PRODUCT_DATABASE];
        const searchVal = searchInput.value.toLowerCase().trim();
        const categoryVal = categoryFilter.value;
        const sortVal = sortingSelect.value;

        if(searchVal) items = items.filter(p => p.name.toLowerCase().includes(searchVal));
        if(categoryVal !== 'all') items = items.filter(p => p.category === categoryVal);

        if(sortVal === 'low-high') items.sort((a,b) => a.price - b.price);
        else if(sortVal === 'high-low') items.sort((a,b) => b.price - a.price);
        else if(sortVal === 'rated') items.sort((a,b) => b.rating - a.rating);

        grid.innerHTML = items.length ? items.map(p => generateProductCardMarkup(p)).join('') : `<div class="col-12 text-center py-5 text-muted">No items match your selected filters.</div>`;
    }

    searchInput.addEventListener('input', executeFilterSortPipeline);
    categoryFilter.addEventListener('change', executeFilterSortPipeline);
    sortingSelect.addEventListener('change', executeFilterSortPipeline);

    executeFilterSortPipeline(); // Run initial lifecycle render
}

function generateProductCardMarkup(p) {
    let stars = '';
    for(let i=1; i<=5; i++) stars += `<i class="fa${i <= Math.floor(p.rating) ? 's' : 'r'} fa-star text-warning small"></i>`;
    
    return `
    <div class="col-12 col-md-6 col-lg-3 mb-4">
        <div class="card product-card">
            ${p.badge ? `<span class="product-badge">${p.badge}</span>` : ''}
            <div class="wishlist-icon" onclick="showToastNotification('Added to Wishlist!')"><i class="far fa-heart"></i></div>
            <div class="product-img-wrapper">
                <img src="${p.img}" alt="${p.name}">
            </div>
            <div class="card-body px-0 pt-3">
                <p class="text-uppercase text-muted small mb-1">${p.category}</p>
                <h5 class="card-title text-truncate mb-2" style="font-size:1.1rem; font-family:var(--bs-body-font-family); font-weight:500;">${p.name}</h5>
                <div class="mb-2">${stars} <span class="text-muted small">(${p.rating})</span></div>
                <div class="d-flex justify-content-between align-items-center mt-3">
                    <span class="fw-bold fs-5">$${p.price.toFixed(2)}</span>
                    <button class="btn btn-premium btn-sm py-2" onclick="addToCart(${p.id})">Add to Cart</button>
                </div>
            </div>
        </div>
    </div>`;
}

// Shopping Cart Module
function renderCartPage() {
    const wrapper = document.getElementById('cart-page-wrapper');
    if(!cart.length) {
        wrapper.innerHTML = `<div class="text-center py-5"><h3>Your cart is empty</h3><a href="products.html" class="btn btn-premium mt-3">Shop Collections</a></div>`;
        return;
    }

    let subtotal = 0;
    let itemsHtml = cart.map(item => {
        const lineTotal = item.price * item.quantity;
        subtotal += lineTotal;
        return `
        <div class="row align-items-center mb-4 pb-4 border-bottom">
            <div class="col-3 col-md-2">
                <img src="${item.img}" class="img-fluid rounded" alt="${item.name}">
            </div>
            <div class="col-9 col-md-4">
                <h5>${item.name}</h5>
                <p class="text-muted small mb-0">Category: ${item.category}</p>
            </div>
            <div class="col-4 col-md-2 mt-2 mt-md-0">
                <span class="fw-bold">$${item.price.toFixed(2)}</span>
            </div>
            <div class="col-5 col-md-2 mt-2 mt-md-0">
                <div class="input-group input-group-sm border rounded" style="max-width:100px;">
                    <button class="btn btn-light" onclick="mutateQuantity(${item.id}, -1)">-</button>
                    <input type="text" class="form-control text-center bg-transparent border-0" value="${item.quantity}" readonly>
                    <button class="btn btn-light" onclick="mutateQuantity(${item.id}, 1)">+</button>
                </div>
            </div>
            <div class="col-3 col-md-2 text-end mt-2 mt-md-0">
                <button class="btn btn-link text-danger" onclick="removeCartItem(${item.id})"><i class="far fa-trash-alt"></i></button>
            </div>
        </div>`;
    }).join('');

    const delivery = subtotal > 150 ? 0.00 : 15.00;
    const total = subtotal + delivery;

    wrapper.innerHTML = `
    <div class="row">
        <div class="col-lg-8">${itemsHtml}</div>
        <div class="col-lg-4">
            <div class="glass-card p-4">
                <h4 class="mb-4">Order Summary</h4>
                <div class="d-flex justify-content-between mb-2"><span>Subtotal</span><span>$${subtotal.toFixed(2)}</span></div>
                <div class="d-flex justify-content-between mb-2"><span>Shipping</span><span>${delivery === 0 ? 'FREE' : '$' + delivery.toFixed(2)}</span></div>
                <hr>
                <div class="d-flex justify-content-between mb-4 fw-bold fs-5"><span>Total</span><span>$${total.toFixed(2)}</span></div>
                <a href="checkout.html" class="btn btn-premium w-100 mb-2">Proceed To Checkout</a>
                <a href="products.html" class="btn btn-outline-dark w-100 rounded-0">Continue Shopping</a>
            </div>
        </div>
    </div>`;
}

function mutateQuantity(id, delta) {
    const item = cart.find(c => c.id === id);
    if(item) {
        item.quantity += delta;
        if(item.quantity <= 0) return removeCartItem(id);
        syncCartState();
        renderCartPage();
    }
}

function removeCartItem(id) {
    cart = cart.filter(c => c.id !== id);
    syncCartState();
    renderCartPage();
}

// Checkout Form Module
function renderCheckoutPage() {
    const container = document.getElementById('checkout-items-summary');
    if(!cart.length) {
        window.location.href = 'products.html';
        return;
    }

    let subtotal = 0;
    let summaryHtml = cart.map(item => {
        subtotal += (item.price * item.quantity);
        return `<div class="d-flex justify-content-between small mb-2">
            <span class="text-muted">${item.name} (x${item.quantity})</span>
            <span class="fw-bold">$${(item.price * item.quantity).toFixed(2)}</span>
        </div>`;
    }).join('');

    const delivery = subtotal > 150 ? 0.00 : 15.00;
    const grandTotal = subtotal + delivery;

    container.innerHTML = `
        ${summaryHtml}
        <hr>
        <div class="d-flex justify-content-between mb-2"><span>Shipping Fee</span><span>${delivery === 0 ? 'FREE' : '$' + delivery.toFixed(2)}</span></div>
        <div class="d-flex justify-content-between fw-bold fs-5 mt-3"><span>Grand Total</span><span>$${grandTotal.toFixed(2)}</span></div>
    `;

    const form = document.getElementById('checkout-form');
    form.addEventListener('submit', (e) => {
        e.preventDefault();
        if(!form.checkValidity()) {
            e.stopPropagation();
            form.classList.add('was-validated');
            return;
        }

        // Execution of successful Order State Generation
        const generatedOrderId = 'TW-' + Math.floor(100000 + Math.random() * 900000);
        document.getElementById('checkout-page-wrapper').innerHTML = `
            <div class="text-center py-5 glass-card max-width-600 mx-auto p-5" style="animation: fadeInUp 0.6s ease;">
                <div class="mb-4 text-success"><i class="fas fa-check-circle fa-5x"></i></div>
                <h2 class="mb-3">Order Placed Successfully!</h2>
                <p class="lead mb-4">Thank you for shopping with TrendWear. Your transactional workflow is authenticated.</p>
                <div class="bg-light p-3 rounded mb-4 text-dark"><span class="fw-bold">Your Tracking Order ID:</span> ${generatedOrderId}</div>
                <a href="products.html" class="btn btn-premium px-5">Continue Shopping</a>
            </div>
        `;
        cart = [];
        syncCartState();
    });
}

// User Authentication Module
function initLoginForm() {
    const form = document.getElementById('login-form');
    const pwdInput = document.getElementById('password-input');
    const viewPwdToggle = document.getElementById('view-password-toggle');

    if(viewPwdToggle){
        viewPwdToggle.addEventListener('click', () => {
            const isPwd = pwdInput.type === "password";
            pwdInput.type = isPwd ? "text" : "password";
            viewPwdToggle.className = isPwd ? "far fa-eye-slash" : "far fa-eye";
        });
    }

    form.addEventListener('submit', (e) => {
        e.preventDefault();
        if(form.checkValidity()) {
            showToastNotification("Logged in successfully! Redirecting...");
            setTimeout(() => window.location.href = 'index.html', 1500);
        } else {
            form.classList.add('was-validated');
        }
    });
}