const debounce = (func, delay = 300) => {
    let timeoutId; 
    
    return function (...args) {
        clearTimeout(timeoutId);
        
        timeoutId = setTimeout(() => {
            func.apply(this, args); 
        }, delay);
    };
};

const throttle = (func, limit = 300) => {
    let inThrottle; 
    
    return function (...args) {
        if (!inThrottle) {
            func.apply(this, args); 
            inThrottle = true;
            
            setTimeout(() => {
                inThrottle = false;
            }, limit);
        }
    };
};

const validateEmail = (email) => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
};

const validatePhone = (phone) => {
    const phoneRegex = /^[\d\s\-\+\(\)]+$/;
    return phoneRegex.test(phone) && phone.replace(/\D/g, '').length >= 10;
};

const validateZipCode = (zip) => {
    const zipRegex = /^\d{5}(-\d{4})?$/;
    return zipRegex.test(zip);
};

const validateCardNumber = (cardNumber) => {
    const sanitized = cardNumber.replace(/\s/g, '');
    
    if (!/^\d+$/.test(sanitized) || sanitized.length < 13 || sanitized.length > 19) {
        return false;
    }

    let sum = 0;
    let isEven = false;
    
    for (let i = sanitized.length - 1; i >= 0; i--) {
        let digit = parseInt(sanitized[i], 10);
        
        if (isEven) {
            digit *= 2;
            if (digit > 9) digit -= 9;
        }
        
        sum += digit;
        isEven = !isEven;
    }
    
    return sum % 10 === 0;
};

const validateCVV = (cvv) => {
    return /^\d{3,4}$/.test(cvv);
};

const validateExpiry = (expiry) => {
    const [month, year] = expiry.split('/').map(x => parseInt(x, 10));
    const now = new Date();
    const currentYear = now.getFullYear() % 100;
    const currentMonth = now.getMonth() + 1;
    
    if (!month || !year || month < 1 || month > 12) {
        return false;
    }
    
    if (year < currentYear || (year === currentYear && month < currentMonth)) {
        return false;
    }
    
    return true;
};

const validateForm = (formData) => {
    const errors = {};
    
    try {
        Object.keys(formData).forEach(key => {
            if (!formData[key] || formData[key].trim() === '') {
                errors[key] = `${key} is required`;
            }
        });

        if (formData.email && !validateEmail(formData.email)) {
            errors.email = 'Invalid email format';
        }
        
        if (formData.zip && !validateZipCode(formData.zip)) {
            errors.zip = 'Invalid ZIP code format';
        }
        
        if (formData.cardNumber && !validateCardNumber(formData.cardNumber)) {
            errors.cardNumber = 'Invalid card number';
        }
        
        if (formData.cvv && !validateCVV(formData.cvv)) {
            errors.cvv = 'Invalid CVV';
        }
        
        if (formData.expiry && !validateExpiry(formData.expiry)) {
            errors.expiry = 'Invalid or expired card';
        }
        
        return {
            isValid: Object.keys(errors).length === 0,
            errors
        };
    } catch (error) {
        console.error('Form validation error:', error);
        return {
            isValid: false,
            errors: { general: 'Validation error occurred' }
        };
    }
};

const formatPrice = (price) => {
    return `$${parseFloat(price).toFixed(2)}`;
};

const formatCurrency = (amount, locale = 'en-US', currency = 'USD') => {
    try {
        return new Intl.NumberFormat(locale, {
            style: 'currency',
            currency: currency
        }).format(amount);
    } catch (error) {
        console.error('Currency formatting error:', error);
        return formatPrice(amount);
    }
};

const formatNumber = (number) => {
    return number.toLocaleString();
};

const formatRating = (rating) => {
    const stars = Math.round(rating);
    return '⭐'.repeat(stars);
};

const truncateText = (text, length = 50) => {
    if (text.length <= length) return text;
    return text.substring(0, length) + '...';
};

const generateId = () => {
    return `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
};

const getElement = (selector) => {
    try {
        const element = document.querySelector(selector);
        if (!element) {
            console.warn(`Element not found: ${selector}`);
            return null;
        }
        return element;
    } catch (error) {
        console.error(`Error selecting element: ${selector}`, error);
        return null;
    }
};

const getElements = (selector) => {
    try {
        return document.querySelectorAll(selector);
    } catch (error) {
        console.error(`Error selecting elements: ${selector}`, error);
        return [];
    }
};

const createElement = (tag, attributes = {}, content = '') => {
    try {
        const element = document.createElement(tag);
        
        Object.keys(attributes).forEach(key => {
            if (key === 'className') {
                element.className = attributes[key];
            } else if (key === 'innerHTML') {
                element.innerHTML = attributes[key];
            } else if (key.startsWith('data-')) {
                element.setAttribute(key, attributes[key]);
            } else {
                element.setAttribute(key, attributes[key]);
            }
        });

        if (content && !attributes.innerHTML) {
            element.textContent = content;
        }
        
        return element;
    } catch (error) {
        console.error('Error creating element:', error);
        return null;
    }
};

const addClasses = (element, classes) => {
    if (element && Array.isArray(classes)) {
        classes.forEach(cls => element.classList.add(cls));
    }
};

const removeClasses = (element, classes) => {
    if (element && Array.isArray(classes)) {
        classes.forEach(cls => element.classList.remove(cls));
    }
};

const toggleClass = (element, className) => {
    if (element) {
        element.classList.toggle(className);
    }
};

const deepClone = (obj) => {
    try {
        return JSON.parse(JSON.stringify(obj));
    } catch (error) {
        console.error('Error cloning object:', error);
        return obj;
    }
};

const mergeObjects = (target, source) => {
    return {
        ...target,
        ...source
    };
};

const sortByProperty = (arr, property, order = 'asc') => {
    return [...arr].sort((a, b) => {
        const aVal = a[property];
        const bVal = b[property];
        
        if (typeof aVal === 'string') {
            return order === 'asc' 
                ? aVal.localeCompare(bVal)
                : bVal.localeCompare(aVal);
        }
        
        return order === 'asc' ? aVal - bVal : bVal - aVal;
    });
};

const groupBy = (arr, property) => {
    return arr.reduce((acc, item) => {
        const key = item[property];
        if (!acc[key]) {
            acc[key] = [];
        }
        acc[key].push(item);
        return acc;
    }, {});
};

const filterByMultiple = (arr, conditions) => {
    return arr.filter(item => {
        return Object.keys(conditions).every(key => {
            if (typeof conditions[key] === 'function') {
                return conditions[key](item[key]);
            }
            return item[key] === conditions[key];
        });
    });
};

const delay = (ms = 1000) => {
    return new Promise(resolve => setTimeout(resolve, ms));
};

const retryPromise = async (fn, retries = 3, delay = 1000) => {
    try {
        return await fn();
    } catch (error) {
        if (retries <= 0) throw error;
        
        await delay(delay);
        return retryPromise(fn, retries - 1, delay);
    }
};

const promiseWithTimeout = (promise, timeoutMs = 5000) => {
    return Promise.race([
        promise,
        new Promise((_, reject) =>
            setTimeout(() => reject(new Error('Promise timeout')), timeoutMs)
        )
    ]);
};


const Storage = {
    set: (key, value) => {
        try {
            localStorage.setItem(key, JSON.stringify(value));
            return true;
        } catch (error) {
            console.error('Storage error:', error);
            return false;
        }
    },
    
    get: (key, defaultValue = null) => {
        try {
            const item = localStorage.getItem(key);
            return item ? JSON.parse(item) : defaultValue;
        } catch (error) {
            console.error('Storage error:', error);
            return defaultValue;
        }
    },
    
    remove: (key) => {
        try {
            localStorage.removeItem(key);
            return true;
        } catch (error) {
            console.error('Storage error:', error);
            return false;
        }
    },
    
    clear: () => {
        try {
            localStorage.clear();
            return true;
        } catch (error) {
            console.error('Storage error:', error);
            return false;
        }
    }
};

const onEvent = (selector, eventType, callback) => {
    try {
        const elements = document.querySelectorAll(selector);
        elements.forEach(element => {
            element.addEventListener(eventType, callback);
        });
    } catch (error) {
        console.error('Event handler error:', error);
    }
};

const delegateEvent = (parentSelector, childSelector, eventType, callback) => {
    try {
        const parent = document.querySelector(parentSelector);
        if (!parent) return;
        
        parent.addEventListener(eventType, (e) => {
            const target = e.target.closest(childSelector);
            if (target) {
                callback.call(target, e);
            }
        });
    } catch (error) {
        console.error('Event delegation error:', error);
    }
};
