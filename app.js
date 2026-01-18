

const AppConfig = {
    ITEMS_PER_PAGE: 12,
    SEARCH_DELAY: 500,
    SCROLL_THRESHOLD: 100
};


let appState = {
    currentPage: 'home',
    currentProductPage: 1,
    filteredProducts: [],
    allProducts: PRODUCTS, 
    selectedFilters: {
        categories: [],
        maxPrice: 100,
        ratings: []
    },
    sortBy: 'default'
};


document.addEventListener('DOMContentLoaded', () => {
    initializeApp();
});


const initializeApp = () => {
    console.log('🚀 Initializing GrocerHub App...');
    
    try {
        loadTheme();
        
        setupEventListeners();
        
        loadFeaturedProducts();
        
        loadCategories();

        loadProductPage();

        updateCartBadge();
        updateWishlistBadge();
        
        navigateTo('home');
        
        console.log('✅ App initialized successfully');
    } catch (error) {
        console.error('Error initializing app:', error);
        showToast('Error initializing app', 'error');
    }
};


const setupEventListeners = () => {
    document.querySelectorAll('.nav-link').forEach(link => {
        link.addEventListener('click', (e) => {
            e.preventDefault();
            const page = link.dataset.page;
            if (page) navigateTo(page);
        });
    });

    const mobileMenuToggle = getElement('#mobileMenuToggle');
    const navLinks = getElement('#navLinks');
    
    if (mobileMenuToggle && navLinks) {
        mobileMenuToggle.addEventListener('click', () => {
            navLinks.classList.toggle('active');

            navLinks.querySelectorAll('.nav-link').forEach(link => {
                link.addEventListener('click', () => {
                    navLinks.classList.remove('active');
                });
            });
        });
    }
    
    const searchInput = getElement('#searchInput');
    const debouncedSearch = debounce(() => {
        const searchTerm = searchInput.value.toLowerCase().trim();
        filterAndDisplayProducts(searchTerm);
    }, AppConfig.SEARCH_DELAY);
    
    if (searchInput) {
        searchInput.addEventListener('input', debouncedSearch);
    }
    
    const themeToggle = getElement('#themeToggle');
    if (themeToggle) {
        themeToggle.addEventListener('click', toggleTheme);
    }
    
    const priceRange = getElement('#priceRange');
    if (priceRange) {
        priceRange.addEventListener('change', (e) => {
            appState.selectedFilters.maxPrice = parseInt(e.target.value);
            applyFilters();
            updatePriceDisplay();
        });
    }
    
    const categoryFilter = getElement('#categoryFilter');
    if (categoryFilter) {
        categoryFilter.addEventListener('change', (e) => {
            if (e.target.type === 'checkbox') {
                const value = e.target.value;
                
                if (e.target.checked) {
                    appState.selectedFilters.categories.push(value);
                } else {
                    appState.selectedFilters.categories = appState.selectedFilters.categories.filter(c => c !== value);
                }
                
                applyFilters();
            }
        });
    }
    
    
    const ratingFilter = getElement('#ratingFilter');
    if (ratingFilter) {
        ratingFilter.addEventListener('change', (e) => {
            if (e.target.type === 'checkbox') {
                const value = parseInt(e.target.value);
                
                if (e.target.checked) {
                    appState.selectedFilters.ratings.push(value);
                } else {
                    appState.selectedFilters.ratings = appState.selectedFilters.ratings.filter(r => r !== value);
                }
                
                applyFilters();
            }
        });
    }
    
    const sortSelect = getElement('#sortSelect');
    if (sortSelect) {
        sortSelect.addEventListener('change', (e) => {
            appState.sortBy = e.target.value;
            applyFilters();
        });
    }
    
    const resetFilters = getElement('#resetFilters');
    if (resetFilters) {
        resetFilters.addEventListener('click', resetAllFilters);
    }
    
    const closeModal = getElement('#closeModal');
    const modal = getElement('#productModal');
    
    if (closeModal) {
        closeModal.addEventListener('click', closeProductModal);
    }
    
    if (modal) {
        modal.addEventListener('click', (e) => {
            if (e.target === modal) {
                closeProductModal();
            }
        });
    }
    
    setupCartPageListeners();
    
    setupCheckoutPageListeners();
    
    setupWishlistPageListeners();
};


const navigateTo = (page) => {
    const pages = document.querySelectorAll('.page');
    pages.forEach(p => p.classList.remove('active'));
    
    const selectedPage = getElement(`#${page}Page`);
    if (selectedPage) {
        selectedPage.classList.add('active');
    }
    
    document.querySelectorAll('.nav-link').forEach(link => {
        link.classList.remove('active');
        if (link.dataset.page === page) {
            link.classList.add('active');
        }
    });
    
    appState.currentPage = page;
    
    if (page === 'cart') loadCartPage();
    if (page === 'checkout') loadCheckoutPage();
    if (page === 'wishlist') loadWishlistPage();
    if (page === 'products') loadProductPage();
};


const loadFeaturedProducts = () => {
    const container = getElement('#featuredProducts');
    if (!container) return;
    
    const featured = appState.allProducts
        .sort((a, b) => b.rating - a.rating)
        .slice(0, 8);
    
    container.innerHTML = featured.map(product => createProductCard(product)).join('');
    
    attachProductCardListeners();
};

const loadCategories = () => {
    const container = getElement('#categoriesGrid');
    if (!container) return;
    
    const categories = [...new Set(appState.allProducts.map(p => p.category))];
    
    container.innerHTML = categories.map(category => {
        const emoji = PRODUCT_EMOJIS[category];
        const count = appState.allProducts.filter(p => p.category === category).length;
        
        return `
            <div class="category-card" onclick="filterByCategory('${category}')">
                <div class="category-card-icon">${emoji}</div>
                <div class="category-card-name">${category}</div>
                <p style="font-size: 0.9rem; opacity: 0.9;">${count} items</p>
            </div>
        `;
    }).join('');
};

const loadProductPage = () => {
    initializeFilters();
    applyFilters();
    displayProducts();
};

const initializeFilters = () => {
    const categoryFilter = getElement('#categoryFilter');
    if (!categoryFilter) return;
    
    const categories = [...new Set(appState.allProducts.map(p => p.category))];
    
    categoryFilter.innerHTML = categories.map(category => `
        <label>
            <input type="checkbox" value="${category}" class="category-checkbox">
            ${category}
        </label>
    `).join('');
};

const filterByCategory = (category) => {
   
    navigateTo('products');
    
    
    appState.selectedFilters.categories = [category];
    
    
    const checkbox = document.querySelector(`input[value="${category}"]`);
    if (checkbox) checkbox.checked = true;
    
    
    applyFilters();
};

const applyFilters = () => {
    
    
    appState.filteredProducts = appState.allProducts.filter(product => {
      
        if (appState.selectedFilters.categories.length > 0) {
            if (!appState.selectedFilters.categories.includes(product.category)) {
                return false;
            }
        }
        
        if (product.price > appState.selectedFilters.maxPrice) {
            return false;
        }
        
        if (appState.selectedFilters.ratings.length > 0) {
            const minRating = Math.min(...appState.selectedFilters.ratings);
            if (product.rating < minRating) {
                return false;
            }
        }
        
        return true;
    });
    
    applySorting();
    
    appState.currentProductPage = 1;
    displayProducts();
    updateProductCount();
};

const applySorting = () => {
   
    const sortFunctions = {
        'default': () => appState.filteredProducts,
        'price-low': () => sortByProperty(appState.filteredProducts, 'price', 'asc'),
        'price-high': () => sortByProperty(appState.filteredProducts, 'price', 'desc'),
        'rating': () => sortByProperty(appState.filteredProducts, 'rating', 'desc'),
        'name': () => sortByProperty(appState.filteredProducts, 'name', 'asc')
    };
    
    const sortFunction = sortFunctions[appState.sortBy] || sortFunctions['default'];
    appState.filteredProducts = sortFunction();
};

const filterAndDisplayProducts = (searchTerm) => {
    if (!searchTerm) {
        appState.filteredProducts = appState.allProducts;
    } else {
       
        appState.filteredProducts = appState.allProducts.filter(product => {
            return product.name.toLowerCase().includes(searchTerm) ||
                   product.category.toLowerCase().includes(searchTerm) ||
                   product.description.toLowerCase().includes(searchTerm);
        });
    }
    
    appState.currentProductPage = 1;
    displayProducts();
    updateProductCount();
};

const displayProducts = () => {
    const container = getElement('#productsGrid');
    if (!container) return;
    
   
    const totalPages = Math.ceil(appState.filteredProducts.length / AppConfig.ITEMS_PER_PAGE);
    const startIndex = (appState.currentProductPage - 1) * AppConfig.ITEMS_PER_PAGE;
    const endIndex = startIndex + AppConfig.ITEMS_PER_PAGE;
    
   
    const productsToDisplay = appState.filteredProducts.slice(startIndex, endIndex);
    
    if (productsToDisplay.length === 0) {
        container.innerHTML = '<div class="empty-message" style="grid-column: 1/-1;">No products found</div>';
        displayPagination(totalPages);
        return;
    }
    
   
    container.innerHTML = productsToDisplay.map(product => createProductCard(product)).join('');
    
    
    displayPagination(totalPages);
    
    
    attachProductCardListeners();
};

const displayPagination = (totalPages) => {
    const container = getElement('#pagination');
    if (!container) return;
    
    if (totalPages <= 1) {
        container.innerHTML = '';
        return;
    }
    
    let html = '';
    
   
    if (appState.currentProductPage > 1) {
        html += `<button onclick="changePage(${appState.currentProductPage - 1})">← Previous</button>`;
    }
    
    
    for (let i = 1; i <= totalPages; i++) {
        if (i === appState.currentProductPage) {
            html += `<button class="active" disabled>${i}</button>`;
        } else if (i <= 3 || i > totalPages - 3 || Math.abs(i - appState.currentProductPage) <= 1) {
            html += `<button onclick="changePage(${i})">${i}</button>`;
        } else if (i === 4 || i === totalPages - 3) {
            html += `<span>...</span>`;
        }
    }
    
    
    if (appState.currentProductPage < totalPages) {
        html += `<button onclick="changePage(${appState.currentProductPage + 1})">Next →</button>`;
    }
    
    container.innerHTML = html;
};

const changePage = (pageNumber) => {
    appState.currentProductPage = pageNumber;
    displayProducts();
    
    
    const productsSection = getElement('.products-section');
    if (productsSection) {
        productsSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
};

const updateProductCount = () => {
    const countElement = getElement('#productCount');
    if (countElement) {
        countElement.textContent = `Showing ${appState.filteredProducts.length} products`;
    }
};

const resetAllFilters = () => {
    appState.selectedFilters = {
        categories: [],
        maxPrice: 100,
        ratings: []
    };
    appState.sortBy = 'default';
    
    
    document.querySelectorAll('.category-checkbox').forEach(cb => cb.checked = false);
    document.querySelectorAll('.rating-checkbox').forEach(cb => cb.checked = false);
    
    const priceRange = getElement('#priceRange');
    if (priceRange) priceRange.value = 100;
    updatePriceDisplay();
    
    const sortSelect = getElement('#sortSelect');
    if (sortSelect) sortSelect.value = 'default';
    
    const searchInput = getElement('#searchInput');
    if (searchInput) searchInput.value = '';
    
    
    appState.filteredProducts = appState.allProducts;
    displayProducts();
    updateProductCount();
};

const updatePriceDisplay = () => {
    const display = getElement('#maxPriceDisplay');
    if (display) {
        display.textContent = `$${appState.selectedFilters.maxPrice}`;
    }
};



const createProductCard = (product) => {
    
    const isInWishlist = Wishlist.hasItem(product.id);
    
    return `
        <div class="product-card" data-product-id="${product.id}">
            <div class="product-image" onclick="showProductModal(${product.id})">
                <span>${product.image}</span>
                ${product.badge ? `<span class="product-badge">${product.badge}</span>` : ''}
            </div>
            <div class="product-info">
                <span class="product-category">${product.category}</span>
                <h3 class="product-name">${truncateText(product.name, 40)}</h3>
                <div class="product-rating">
                    <span>${formatRating(product.rating)}</span>
                    <span style="color: #6b7280; font-size: 0.85rem;">(${product.reviews})</span>
                </div>
                <div class="product-price">${formatPrice(product.price)}</div>
                <div class="product-actions">
                    <button class="btn-cart" onclick="addToCartFromCard(${product.id})">Add to Cart</button>
                    <button class="btn-wishlist ${isInWishlist ? 'active' : ''}" onclick="toggleWishlist(${product.id})">
                        ${isInWishlist ? '❤️' : '🤍'}
                    </button>
                </div>
            </div>
        </div>
    `;
};

const attachProductCardListeners = () => {
    
};

const addToCartFromCard = (productId) => {
    const product = appState.allProducts.find(p => p.id === productId);
    if (!product) return;
    
    const result = Cart.addItem(product, 1);
    
    if (result.success) {
        showToast(`✓ ${product.name} added to cart`, 'success');
        updateCartBadge();
    } else {
        showToast(result.message, 'error');
    }
};

const toggleWishlist = (productId) => {
    const product = appState.allProducts.find(p => p.id === productId);
    if (!product) return;
    
    if (Wishlist.hasItem(productId)) {
        Wishlist.removeItem(productId);
        showToast('✗ Removed from wishlist');
    } else {
        Wishlist.addItem(product);
        showToast('♥ Added to wishlist');
    }
    
    updateWishlistBadge();
    
    
    const card = document.querySelector(`[data-product-id="${productId}"]`);
    if (card) {
        const wishlistBtn = card.querySelector('.btn-wishlist');
        if (wishlistBtn) {
            wishlistBtn.classList.toggle('active');
            wishlistBtn.textContent = Wishlist.hasItem(productId) ? '❤️' : '🤍';
        }
    }
};


const showProductModal = (productId) => {
    const product = appState.allProducts.find(p => p.id === productId);
    if (!product) return;
    
    const modalBody = getElement('#modalBody');
    if (!modalBody) return;
    
    const isInWishlist = Wishlist.hasItem(productId);
    
   
    modalBody.innerHTML = `
        <div class="modal-image">${product.image}</div>
        <div class="modal-details">
            <span class="product-category">${product.category}</span>
            <h2>${product.name}</h2>
            <div class="modal-rating">
                <span>${formatRating(product.rating)}</span>
                <span style="color: #6b7280;">${product.rating}/5 (${product.reviews} reviews)</span>
            </div>
            <div class="modal-price">${formatPrice(product.price)}</div>
            <p class="modal-description">${product.description}</p>
            <div class="product-actions">
                <button class="btn-cart" onclick="addToCartFromCard(${productId})">🛒 Add to Cart</button>
                <button class="btn-wishlist ${isInWishlist ? 'active' : ''}" onclick="toggleWishlist(${productId}); closeProductModal();">
                    ${isInWishlist ? '♥ Remove from Wishlist' : '🤍 Add to Wishlist'}
                </button>
            </div>
        </div>
    `;
    
    const modal = getElement('#productModal');
    if (modal) {
        modal.classList.add('active');
    }
};

const closeProductModal = () => {
    const modal = getElement('#productModal');
    if (modal) {
        modal.classList.remove('active');
    }
};


const loadCartPage = () => {
    const cartItems = Cart.getItems();
    const emptyMsg = getElement('#emptyCartMessage');
    const cartItemsContainer = getElement('#cartItems');
    const cartSummary = getElement('#cartSummary');
    
    if (cartItems.length === 0) {
        if (emptyMsg) emptyMsg.style.display = 'block';
        if (cartItemsContainer) cartItemsContainer.style.display = 'none';
        if (cartSummary) cartSummary.style.display = 'none';
        return;
    }
    
    if (emptyMsg) emptyMsg.style.display = 'none';
    if (cartItemsContainer) cartItemsContainer.style.display = 'block';
    if (cartSummary) cartSummary.style.display = 'block';
    
    if (cartItemsContainer) {
        cartItemsContainer.innerHTML = cartItems.map(item => `
            <div class="cart-item">
                <div class="cart-item-image">${item.image}</div>
                <div class="cart-item-details">
                    <h3>${item.name}</h3>
                    <p>${item.category} • ${formatPrice(item.price)}</p>
                </div>
                <div class="quantity-selector">
                    <button onclick="updateQuantity(${item.id}, ${item.quantity - 1})">−</button>
                    <input type="number" value="${item.quantity}" readonly>
                    <button onclick="updateQuantity(${item.id}, ${item.quantity + 1})">+</button>
                </div>
                <div class="cart-item-total">${formatPrice(item.price * item.quantity)}</div>
                <button class="btn-remove" onclick="removeFromCart(${item.id})">Remove</button>
            </div>
        `).join('');
    }
    
    
    const totals = Cart.getTotal();
    updateCartSummary(totals);
};

const updateQuantity = (productId, newQuantity) => {
    if (newQuantity < 1) {
        removeFromCart(productId);
        return;
    }
    
    Cart.updateQuantity(productId, newQuantity);
    loadCartPage();
};

const removeFromCart = (productId) => {
    Cart.removeItem(productId);
    updateCartBadge();
    showToast('✗ Item removed from cart');
    loadCartPage();
};

const updateCartSummary = (totals) => {
    getElement('#subtotal').textContent = formatPrice(totals.subtotal);
    getElement('#tax').textContent = formatPrice(totals.tax);
    getElement('#shipping').textContent = formatPrice(totals.shipping);
    getElement('#total').textContent = formatPrice(totals.total);
};

const setupCartPageListeners = () => {
   
};

const loadCheckoutPage = () => {
    const cartItems = Cart.getItems();
    const totals = Cart.getTotal();
    
    const summaryHtml = `
        <div style="margin-bottom: var(--spacing-lg);">
            ${cartItems.map(item => `
                <div style="display: flex; justify-content: space-between; padding: var(--spacing-sm) 0; border-bottom: 1px solid var(--border-color);">
                    <span>${item.name} x${item.quantity}</span>
                    <span>${formatPrice(item.price * item.quantity)}</span>
                </div>
            `).join('')}
            <div style="display: flex; justify-content: space-between; padding: var(--spacing-lg) 0; font-weight: bold; font-size: 1.1rem;">
                <span>Total:</span>
                <span>${formatPrice(totals.total)}</span>
            </div>
        </div>
    `;
    
    const summaryContainer = getElement('#checkoutSummary');
    if (summaryContainer) {
        summaryContainer.innerHTML = summaryHtml;
    }
};

const setupCheckoutPageListeners = () => {
    const placeOrderBtn = getElement('#placeOrderBtn');
    if (placeOrderBtn) {
        placeOrderBtn.addEventListener('click', processCheckout);
    }
};

const processCheckout = () => {
  
    const shippingForm = {
        firstName: getElement('#firstName').value,
        lastName: getElement('#lastName').value,
        email: getElement('#email').value,
        address: getElement('#address').value,
        city: getElement('#city').value,
        zip: getElement('#zip').value
    };
    
    const paymentForm = {
        cardName: getElement('#cardName').value,
        cardNumber: getElement('#cardNumber').value,
        expiry: getElement('#expiry').value,
        cvv: getElement('#cvv').value
    };
    
    const formData = { ...shippingForm, ...paymentForm };
    
    const validation = validateForm(formData);
    if (!validation.isValid) {
        const errors = Object.values(validation.errors).join(', ');
        showToast(`Validation error: ${errors}`, 'error');
        return;
    }
    
    try {
        
        const cartItems = Cart.getItems();
        const totals = Cart.getTotal();
        
        
        processPayment(shippingForm, cartItems, totals);
    } catch (error) {
        console.error('Checkout error:', error);
        showToast('Error processing order', 'error');
    }
};

const processPayment = async (shippingData, cartItems, totals) => {
    try {
        showToast('Processing payment...', 'warning');
        
        await delay(2000);

        const userData = {
            name: `${shippingData.firstName} ${shippingData.lastName}`,
            email: shippingData.email,
            address: shippingData.address,
            city: shippingData.city
        };
        
        const orderResult = OrderManager.createOrder(userData, cartItems, totals);
        
        if (orderResult.success) {
            const order = orderResult.order;
            
            Cart.clearCart();
            updateCartBadge();
            
            
            showOrderSuccess(order);
        } else {
            showToast('Error creating order', 'error');
        }
    } catch (error) {
        console.error('Payment error:', error);
        showToast('Payment processing failed', 'error');
    }
};

const showOrderSuccess = (order) => {
    const orderIdEl = getElement('#orderId');
    const orderTotalEl = getElement('#orderTotal');
    
    if (orderIdEl) orderIdEl.textContent = order.orderId;
    if (orderTotalEl) orderTotalEl.textContent = formatPrice(order.totals.total);
    
    navigateTo('success');
};



const loadWishlistPage = () => {
    const wishlistItems = Wishlist.getItems();
    const emptyMsg = getElement('#emptyWishlistMessage');
    const itemsContainer = getElement('#wishlistItems');
    
    if (wishlistItems.length === 0) {
        if (emptyMsg) emptyMsg.style.display = 'block';
        if (itemsContainer) itemsContainer.style.display = 'none';
        return;
    }
    
    if (emptyMsg) emptyMsg.style.display = 'none';
    if (itemsContainer) {
        itemsContainer.style.display = 'grid';
        
        
        const fullProducts = wishlistItems.map(item => 
            appState.allProducts.find(p => p.id === item.id)
        ).filter(Boolean);
        
        itemsContainer.innerHTML = fullProducts.map(product => createProductCard(product)).join('');
        attachProductCardListeners();
    }
};

const setupWishlistPageListeners = () => {
    
};


const updateCartBadge = () => {
    const badge = getElement('#cartBadge');
    if (badge) {
        const count = Cart.getItemCount();
        badge.textContent = count;
        badge.style.display = count > 0 ? 'inline-flex' : 'none';
    }
};

const updateWishlistBadge = () => {
    const badge = getElement('#wishlistBadge');
    if (badge) {
        const count = Wishlist.getItemCount();
        badge.textContent = count;
        badge.style.display = count > 0 ? 'inline-flex' : 'none';
    }
};

const showToast = (message, type = 'success') => {
    const toast = getElement('#toast');
    if (!toast) return;
    
    toast.textContent = message;
    toast.className = `toast show ${type}`;
    
    setTimeout(() => {
        toast.classList.remove('show');
    }, 3000);
};


const toggleTheme = () => {
    const body = document.body;
    const isDark = body.classList.toggle('dark-mode');
    
    const themeIcon = getElement('#themeIcon');
    if (themeIcon) {
        themeIcon.textContent = isDark ? '☀️' : '🌙';
    }

    Session.setTheme(isDark ? 'dark' : 'light');
};

const loadTheme = () => {
    const theme = Session.getTheme();
    
    if (theme === 'dark') {
        document.body.classList.add('dark-mode');
        const themeIcon = getElement('#themeIcon');
        if (themeIcon) themeIcon.textContent = '☀️';
    }
};

document.addEventListener('input', (e) => {
    if (e.target.id === 'cardNumber') {
        let value = e.target.value.replace(/\s/g, '');
        let formatted = value.match(/.{1,4}/g)?.join(' ') || value;
        e.target.value = formatted;
    }
    
    if (e.target.id === 'expiry') {
        let value = e.target.value.replace(/\D/g, '');
        if (value.length >= 2) {
            value = value.slice(0, 2) + '/' + value.slice(2, 4);
        }
        e.target.value = value;
    }
});


console.log('%c🥬 Welcome to GrocerHub!', 'color: #10b981; font-size: 20px; font-weight: bold;');
console.log('%cA fully responsive grocery e-commerce website', 'color: #6b7280; font-size: 14px;');
console.log('%cMade with HTML, CSS, and Vanilla JavaScript ✨', 'color: #f59e0b; font-size: 14px;');
