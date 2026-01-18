const CATEGORIES = [
    'Vegetables',
    'Fruits',
    'Dairy',
    'Meat',
    'Bread',
    'Beverages',
    'Snacks',
    'Condiments',
    'Spices',
    'Frozen'
];

const PRODUCT_NAMES = {
    'Vegetables': ['Tomato', 'Lettuce', 'Carrot', 'Cucumber', 'Onion', 'Pepper', 'Broccoli', 'Spinach', 'Celery', 'Garlic'],
    'Fruits': ['Apple', 'Banana', 'Orange', 'Mango', 'Strawberry', 'Blueberry', 'Grapes', 'Watermelon', 'Lemon', 'Peach'],
    'Dairy': ['Milk', 'Cheese', 'Yogurt', 'Butter', 'Cream', 'Paneer', 'Ice Cream', 'Cottage Cheese', 'Milk Powder', 'Whipped Cream'],
    'Meat': ['Chicken', 'Beef', 'Pork', 'Lamb', 'Fish', 'Shrimp', 'Turkey', 'Duck', 'Salmon', 'Tuna'],
    'Bread': ['Wheat Bread', 'White Bread', 'Multigrain Bread', 'Rye Bread', 'Sourdough', 'Bagel', 'Baguette', 'Naan', 'Croissant', 'Tortilla'],
    'Beverages': ['Orange Juice', 'Apple Juice', 'Milk', 'Coffee', 'Tea', 'Soda', 'Water', 'Smoothie', 'Energy Drink', 'Wine'],
    'Snacks': ['Chips', 'Crackers', 'Cookies', 'Popcorn', 'Granola', 'Nuts', 'Granola Bar', 'Pretzels', 'Trail Mix', 'Chocolate'],
    'Condiments': ['Ketchup', 'Mustard', 'Mayo', 'Vinegar', 'Soy Sauce', 'Hot Sauce', 'BBQ Sauce', 'Ranch Dressing', 'Oil', 'Salt'],
    'Spices': ['Black Pepper', 'Cumin', 'Turmeric', 'Cinnamon', 'Paprika', 'Garlic Powder', 'Ginger', 'Chili Powder', 'Oregano', 'Thyme'],
    'Frozen': ['Frozen Pizza', 'Ice Cream', 'Frozen Vegetables', 'Frozen Berries', 'Frozen Chicken', 'Frozen Peas', 'Popsicles', 'Dumplings', 'Frozen Fries', 'Frozen Dinners']
};

const PRODUCT_EMOJIS = {
    'Vegetables': '🥬',
    'Fruits': '🍎',
    'Dairy': '🧀',
    'Meat': '🥩',
    'Bread': '🍞',
    'Beverages': '🧃',
    'Snacks': '🍿',
    'Condiments': '🍯',
    'Spices': '🌶️',
    'Frozen': '❄️'
};

const generateProducts = () => {
    const products = [];
    let id = 1;

    CATEGORIES.forEach((category, categoryIndex) => {
        const names = PRODUCT_NAMES[category];
        const emoji = PRODUCT_EMOJIS[category];

        for (let i = 0; i < 105; i++) {
            const baseName = names[i % names.length];
            const variant = ['Organic', 'Fresh', 'Premium', 'Local', 'Imported', 'Farm Fresh', 'Super', 'Premium Grade', 'Choice', 'Select'][i % 10];
            
            products.push({
                id: id++,
                name: `${variant} ${baseName} ${i + 1}`,
                category,
                price: parseFloat((Math.random() * 80 + 2).toFixed(2)),
                originalPrice: parseFloat((Math.random() * 120 + 5).toFixed(2)), 
                rating: parseFloat((Math.random() * 2 + 3).toFixed(1)),
                reviews: Math.floor(Math.random() * 300 + 10), 
                emoji,
                badge: Math.random() > 0.7 ? 'Sale' : Math.random() > 0.85 ? 'Trending' : null, 
                inStock: Math.random() > 0.1, 
                description: `High quality ${category.toLowerCase()} ${baseName.toLowerCase()} perfect for healthy eating. Fresh from farm with guaranteed quality.`,
                image: emoji 
            });
        }
    });

    return products;
};


const PRODUCTS = generateProducts();

