const Cart = (() => {
    
    const STORAGE_KEY = 'ecommerce_cart';
    const SHIPPING_COST = 5;
    const TAX_RATE = 0.1;
    
    
    const calculateSubtotal = (items) => {
        return items.reduce((total, item) => {
            return total + (item.price * item.quantity);
        }, 0);
    };
    
    const calculateTax = (subtotal) => {
        return subtotal * TAX_RATE;
    };
    
    const getStoredCart = () => {
        try {
            const stored = Storage.get(STORAGE_KEY, []);
            return Array.isArray(stored) ? stored : [];
        } catch (error) {
            console.error('Error retrieving cart:', error);
            return [];
        }
    };
    
    const saveCart = (items) => {
        try {
            Storage.set(STORAGE_KEY, items);
            return true;
        } catch (error) {
            console.error('Error saving cart:', error);
            return false;
        }
    };
    
    return {
        getItems: () => {
            return deepClone(getStoredCart());
        },
        
        addItem: (product, quantity = 1) => {
            try {
                if (!product || quantity < 1) {
                    throw new Error('Invalid product or quantity');
                }
                
                let items = getStoredCart();
                
                const existingItem = items.find(item => item.id === product.id);
                
                if (existingItem) {
                    existingItem.quantity += quantity;
                } else {
                    
                    items.push({
                        id: product.id,
                        name: product.name,
                        price: product.price,
                        image: product.image,
                        category: product.category,
                        quantity: quantity
                    });
                }
                
                saveCart(items);
                return { success: true, message: 'Added to cart' };
            } catch (error) {
                console.error('Error adding item:', error);
                return { success: false, message: error.message };
            }
        },
        
        removeItem: (productId) => {
            try {
                let items = getStoredCart();
                
                items = items.filter(item => item.id !== productId);
                
                saveCart(items);
                return { success: true, message: 'Item removed' };
            } catch (error) {
                console.error('Error removing item:', error);
                return { success: false, message: error.message };
            }
        },
        
        updateQuantity: (productId, quantity) => {
            try {
                if (quantity < 1) {
                    return this.removeItem(productId);
                }
                
                let items = getStoredCart();
                
                const item = items.find(item => item.id === productId);
                if (item) {
                    item.quantity = quantity;
                    saveCart(items);
                    return { success: true, message: 'Quantity updated' };
                }
                
                return { success: false, message: 'Item not found' };
            } catch (error) {
                console.error('Error updating quantity:', error);
                return { success: false, message: error.message };
            }
        },
        
        clearCart: () => {
            try {
                saveCart([]);
                return { success: true, message: 'Cart cleared' };
            } catch (error) {
                console.error('Error clearing cart:', error);
                return { success: false, message: error.message };
            }
        },
        
        getItemCount: () => {
            const items = getStoredCart();
            return items.reduce((count, item) => count + item.quantity, 0);
        },
        
        getSubtotal: () => {
            return calculateSubtotal(getStoredCart());
        },
        
        getTotal: () => {
            const subtotal = calculateSubtotal(getStoredCart());
            const tax = calculateTax(subtotal);
            return {
                subtotal: parseFloat(subtotal.toFixed(2)),
                tax: parseFloat(tax.toFixed(2)),
                shipping: SHIPPING_COST,
                total: parseFloat((subtotal + tax + SHIPPING_COST).toFixed(2))
            };
        },
        
        
        hasItem: (productId) => {
            const items = getStoredCart();
            return items.some(item => item.id === productId);
        },

        getItem: (productId) => {
            const items = getStoredCart();
            return items.find(item => item.id === productId) || null;
        },

        applyCoupon: (couponCode) => {
            const validCoupons = {
                'SAVE10': 0.10,
                'SAVE20': 0.20,
                'GROCERIES5': 0.05
            };
            
            return validCoupons[couponCode] || null;
        },

        getShippingCost: () => SHIPPING_COST
    };
})();


const Wishlist = (() => {
    const STORAGE_KEY = 'ecommerce_wishlist';
    
    const getStoredWishlist = () => {
        try {
            const stored = Storage.get(STORAGE_KEY, []);
            return Array.isArray(stored) ? stored : [];
        } catch (error) {
            console.error('Error retrieving wishlist:', error);
            return [];
        }
    };
    
    const saveWishlist = (items) => {
        try {
            Storage.set(STORAGE_KEY, items);
            return true;
        } catch (error) {
            console.error('Error saving wishlist:', error);
            return false;
        }
    };
    
    return {
        getItems: () => {
            return deepClone(getStoredWishlist());
        },

        addItem: (product) => {
            try {
                if (!product) {
                    throw new Error('Invalid product');
                }
                
                let items = getStoredWishlist();

                if (!items.some(item => item.id === product.id)) {
                    items.push({
                        id: product.id,
                        name: product.name,
                        price: product.price,
                        image: product.image,
                        category: product.category
                    });
                    saveWishlist(items);
                    return { success: true, message: 'Added to wishlist' };
                }
                
                return { success: true, message: 'Already in wishlist' };
            } catch (error) {
                console.error('Error adding to wishlist:', error);
                return { success: false, message: error.message };
            }
        },

        removeItem: (productId) => {
            try {
                let items = getStoredWishlist();
                items = items.filter(item => item.id !== productId);
                saveWishlist(items);
                return { success: true, message: 'Removed from wishlist' };
            } catch (error) {
                console.error('Error removing from wishlist:', error);
                return { success: false, message: error.message };
            }
        },

        clearWishlist: () => {
            try {
                saveWishlist([]);
                return { success: true, message: 'Wishlist cleared' };
            } catch (error) {
                console.error('Error clearing wishlist:', error);
                return { success: false, message: error.message };
            }
        },

        getItemCount: () => {
            return getStoredWishlist().length;
        },

        hasItem: (productId) => {
            return getStoredWishlist().some(item => item.id === productId);
        },
        
        moveToCart: (productId) => {
            const item = getStoredWishlist().find(item => item.id === productId);
            if (item) {
                Cart.addItem(item, 1);
                this.removeItem(productId);
                return { success: true, message: 'Moved to cart' };
            }
            return { success: false, message: 'Item not found' };
        }
    };
})();


const Session = (() => {
    const USER_STORAGE_KEY = 'ecommerce_user';
    const THEME_STORAGE_KEY = 'ecommerce_theme';
    
    return {
        getUser: () => {
            return Storage.get(USER_STORAGE_KEY, {
                name: '',
                email: '',
                phone: '',
                address: ''
            });
        },

        setUser: (userData) => {
            try {
                Storage.set(USER_STORAGE_KEY, userData);
                return { success: true };
            } catch (error) {
                console.error('Error saving user:', error);
                return { success: false };
            }
        },

        getTheme: () => {
            return Storage.get(THEME_STORAGE_KEY, 'light');
        },

        setTheme: (theme) => {
            try {
                Storage.set(THEME_STORAGE_KEY, theme);
                return { success: true };
            } catch (error) {
                console.error('Error saving theme:', error);
                return { success: false };
            }
        },
        
        logout: () => {
            try {
                Storage.remove(USER_STORAGE_KEY);
                Cart.clearCart();
                return { success: true };
            } catch (error) {
                console.error('Error during logout:', error);
                return { success: false };
            }
        }
    };
})();


const OrderManager = (() => {
    const ORDER_STORAGE_KEY = 'ecommerce_orders';
    const ORDER_ID_STORAGE_KEY = 'ecommerce_order_counter';
    
    const generateOrderId = () => {
        let counter = Storage.get(ORDER_ID_STORAGE_KEY, 1000);
        counter++;
        Storage.set(ORDER_ID_STORAGE_KEY, counter);
        return `#${counter}`;
    };
    
    return {
        createOrder: (userData, cartItems, totals) => {
            try {
                if (!cartItems || cartItems.length === 0) {
                    throw new Error('Cart is empty');
                }
                
                const order = {
                    orderId: generateOrderId(),
                    timestamp: new Date().toISOString(),
                    userData,
                    items: deepClone(cartItems),
                    totals: totals,
                    status: 'confirmed'
                };
                
                let orders = Storage.get(ORDER_STORAGE_KEY, []);
                orders.push(order);
                Storage.set(ORDER_STORAGE_KEY, orders);
                
                return { success: true, order };
            } catch (error) {
                console.error('Error creating order:', error);
                return { success: false, message: error.message };
            }
        },

        getOrders: () => {
            try {
                return Storage.get(ORDER_STORAGE_KEY, []);
            } catch (error) {
                console.error('Error retrieving orders:', error);
                return [];
            }
        },

        getOrder: (orderId) => {
            try {
                const orders = Storage.get(ORDER_STORAGE_KEY, []);
                return orders.find(order => order.orderId === orderId);
            } catch (error) {
                console.error('Error retrieving order:', error);
                return null;
            }
        },

        getUserOrders: (email) => {
            try {
                const orders = Storage.get(ORDER_STORAGE_KEY, []);
                return orders.filter(order => order.userData.email === email);
            } catch (error) {
                console.error('Error retrieving user orders:', error);
                return [];
            }
        }
    };
})();
