// Data and State
let currentUser = JSON.parse(localStorage.getItem('foodzy_user')) || null;
let cart = JSON.parse(localStorage.getItem('foodzy_cart')) || [];

// Restaurant Menus Data
const restaurantMenus = {
    'Spice Garden': [
        { name: 'Butter Chicken', price: 349, img: 'https://images.unsplash.com/photo-1603894584373-5ac82b2ae398?q=80&w=600' },
        { name: 'Paneer Tikka', price: 249, img: 'https://images.unsplash.com/photo-1599487405602-53d9e0344c20?q=80&w=600' },
        { name: 'Garlic Naan', price: 49, img: 'https://images.unsplash.com/photo-1605333396914-25618f0cb6ab?q=80&w=600' }
    ],
    'Ocean Bites': [
        { name: 'Grilled Salmon', price: 599, img: 'https://images.unsplash.com/photo-1467003909585-2f8a72700288?q=80&w=600' },
        { name: 'Crispy Calamari', price: 399, img: 'https://images.unsplash.com/photo-1604908176997-125f25cc6f3d?q=80&w=600' },
        { name: 'Fish and Chips', price: 449, img: 'https://images.unsplash.com/photo-1594498653386-8f378bdcb28e?q=80&w=600' }
    ],
    'Green Bowl': [
        { name: 'Quinoa Power Bowl', price: 299, img: 'https://images.unsplash.com/photo-1512621776951-a57141f2eefd?q=80&w=600' },
        { name: 'Avocado Toast', price: 199, img: 'https://images.unsplash.com/photo-1603048297172-c92544798d5e?q=80&w=600' },
        { name: 'Green Detox Smoothie', price: 149, img: 'https://images.unsplash.com/photo-1628543105342-a81d45140b07?q=80&w=600' }
    ],
    'Urban Grill': [
        { name: 'BBQ Ribs', price: 699, img: 'https://images.unsplash.com/photo-1529193591184-b1d58069ecdd?q=80&w=600' },
        { name: 'Classic Cheeseburger', price: 299, img: 'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?q=80&w=600' },
        { name: 'Steak Frites', price: 749, img: 'https://images.unsplash.com/photo-1600891964092-4316c288032e?q=80&w=600' }
    ]
};

// Initialize app
document.addEventListener('DOMContentLoaded', () => {
    updateAuthUI();
    renderCart();
});

// Navigation / SPA logic
function navigate(pageId) {
    document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));
    document.getElementById(`page-${pageId}`).classList.add('active');
    window.scrollTo(0,0);
}

function viewMenu(restaurantName) {
    document.getElementById('menu-title').innerText = restaurantName;
    const container = document.getElementById('menu-items-container');
    container.innerHTML = '';

    const items = restaurantMenus[restaurantName];
    if(items) {
        items.forEach(item => {
            const article = document.createElement('article');
            article.innerHTML = `
                <img src="${item.img}" alt="${item.name}">
                <h3>${item.name}</h3>
                <p class="price">₹${item.price}</p>
                <button class="btn" onclick="addToCart('${item.name}', ${item.price}, '${item.img}')">🛒 Add to Cart</button>
            `;
            container.appendChild(article);
        });
    }

    navigate('menu');
}

// Modals
function openModal(modalId) {
    closeAllModals();
    document.getElementById('overlay').classList.add('active');
    document.getElementById(modalId).classList.add('active');
}

function closeAllModals() {
    document.getElementById('overlay').classList.remove('active');
    document.querySelectorAll('.modal').forEach(m => m.classList.remove('active'));
    document.getElementById('side-cart').classList.remove('active');
}

function toggleCart() {
    closeAllModals();
    document.getElementById('overlay').classList.add('active');
    document.getElementById('side-cart').classList.add('active');
}

// Authentication
function handleRegister(e) {
    e.preventDefault();
    const name = document.getElementById('reg-name').value;
    const email = document.getElementById('reg-email').value;
    currentUser = { name, email };
    localStorage.setItem('foodzy_user', JSON.stringify(currentUser));
    closeAllModals();
    updateAuthUI();
    showToast('Registration successful! Welcome ' + name);
}

function handleLogin(e) {
    e.preventDefault();
    const email = document.getElementById('login-email').value;
    currentUser = { name: email.split('@')[0], email }; // simulated login
    localStorage.setItem('foodzy_user', JSON.stringify(currentUser));
    closeAllModals();
    updateAuthUI();
    showToast('Logged in successfully!');
}

function logout() {
    currentUser = null;
    localStorage.removeItem('foodzy_user');
    updateAuthUI();
    showToast('Logged out');
}

function updateAuthUI() {
    const btn = document.getElementById('auth-btn');
    if(currentUser) {
        btn.innerText = `Hi, ${currentUser.name.toUpperCase()} (Logout)`;
        btn.onclick = logout;
    } else {
        btn.innerText = 'Login / Sign Up';
        btn.onclick = () => openModal('modal-login');
    }
}

// Cart System
function addToCart(name, price, img) {
    const existing = cart.find(i => i.name === name);
    if(existing) {
        existing.qty += 1;
    } else {
        cart.push({ name, price, img, qty: 1 });
    }
    saveCart();
    renderCart();
    
    // Animate badge
    const badge = document.getElementById('cart-badge');
    badge.style.transform = 'scale(1.5)';
    setTimeout(() => badge.style.transform = 'scale(1)', 200);

    showToast(`${name} added to cart!`);
}

function removeFromCart(name) {
    cart = cart.filter(i => i.name !== name);
    saveCart();
    renderCart();
}

function clearCart() {
    cart = [];
    saveCart();
    renderCart();
    showToast('Cart cleared!');
}

function saveCart() {
    localStorage.setItem('foodzy_cart', JSON.stringify(cart));
}

function renderCart() {
    const container = document.getElementById('cart-items');
    const badge = document.getElementById('cart-badge');
    const totalEl = document.getElementById('cart-total');
    
    container.innerHTML = '';
    let total = 0;
    let count = 0;

    if(cart.length === 0) {
        container.innerHTML = '<p style="text-align:center; color:var(--text-muted); margin-top:2rem;">Your cart is empty.</p>';
        document.getElementById('clear-cart-btn').style.display = 'none';
    } else {
        document.getElementById('clear-cart-btn').style.display = 'inline-block';
        cart.forEach(item => {
            total += item.price * item.qty;
            count += item.qty;
            container.innerHTML += `
                <div class="cart-item">
                    <img src="${item.img}" alt="${item.name}">
                    <div class="cart-item-details">
                        <div class="cart-item-title">${item.name}</div>
                        <div class="cart-item-price">₹${item.price} x ${item.qty}</div>
                    </div>
                    <button class="btn remove-btn" onclick="removeFromCart('${item.name}')">X</button>
                </div>
            `;
        });
    }

    badge.innerText = count;
    totalEl.innerText = total.toLocaleString('en-IN');
    document.getElementById('checkout-total').innerText = '₹' + total.toLocaleString('en-IN');
}

// Checkout
function proceedToCheckout() {
    if(!currentUser) {
        showToast('Please login to place an order.');
        openModal('modal-login');
        return;
    }
    if(cart.length === 0) {
        showToast('Your cart is empty!');
        return;
    }
    openModal('modal-checkout');
}

function handleCheckout(e) {
    e.preventDefault();
    const address = document.getElementById('checkout-address').value;
    const payment = document.getElementById('checkout-payment').value;
    alert(`Order placed successfully!\nMethod: ${payment}\nIt will be delivered to: ${address}`);
    cart = [];
    saveCart();
    renderCart();
    closeAllModals();
    navigate('home');
}

// Toast Notification
function showToast(message) {
    const container = document.getElementById('toast-container');
    const toast = document.createElement('div');
    toast.className = 'toast';
    toast.innerText = message;
    container.appendChild(toast);
    
    setTimeout(() => {
        toast.classList.add('hide');
        setTimeout(() => toast.remove(), 300);
    }, 3000);
}

// Geolocation
function getLocation() {
    const addressBox = document.getElementById('checkout-address');
    const mapFrame = document.getElementById('map-frame');
    
    if (navigator.geolocation) {
        addressBox.value = "Fetching your live location...";
        navigator.geolocation.getCurrentPosition(
            async (position) => {
                const lat = position.coords.latitude;
                const lon = position.coords.longitude;
                
                // Update the map iframe to center on user's location
                mapFrame.src = `https://www.openstreetmap.org/export/embed.html?bbox=${lon-0.01},${lat-0.01},${lon+0.01},${lat+0.01}&layer=mapnik&marker=${lat},${lon}`;
                
                // Fetch address from OpenStreetMap Nominatim API
                try {
                    const response = await fetch(`https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lon}`);
                    const data = await response.json();
                    if(data && data.display_name) {
                        addressBox.value = data.display_name;
                        showToast('Live location added!');
                    } else {
                        addressBox.value = `Lat: ${lat}, Lon: ${lon}`;
                        showToast('Location coordinates added!');
                    }
                } catch(err) {
                    addressBox.value = `Lat: ${lat}, Lon: ${lon}`;
                    showToast('Location added (Address lookup failed)');
                }
            },
            (error) => {
                showToast('Unable to retrieve your location. Check permissions.');
                addressBox.value = "";
            }
        );
    } else {
        showToast("Geolocation is not supported by this browser.");
    }
}

// Food Roulette Logic
function spinRoulette() {
    const allItems = [];
    for(let rest in restaurantMenus) {
        restaurantMenus[rest].forEach(item => allItems.push(item));
    }
    
    const resultBox = document.getElementById('roulette-result');
    const addBtn = document.getElementById('roulette-add-btn');
    addBtn.style.display = 'none';
    
    let counter = 0;
    const maxSpins = 20;
    const interval = setInterval(() => {
        const randomItem = allItems[Math.floor(Math.random() * allItems.length)];
        resultBox.innerHTML = `
            <img src="${randomItem.img}" style="width:100px; height:100px; border-radius:50%; object-fit:cover; margin-bottom:1rem; filter:blur(2px); transition:none;">
            <h3 style="font-size:1.4rem;">${randomItem.name}</h3>
        `;
        counter++;
        
        if(counter >= maxSpins) {
            clearInterval(interval);
            const winner = allItems[Math.floor(Math.random() * allItems.length)];
            resultBox.innerHTML = `
                <img src="${winner.img}" style="width:120px; height:120px; border-radius:50%; object-fit:cover; margin-bottom:1rem; box-shadow: 0 0 20px #f1c40f; transform:scale(1.1); transition:all 0.3s;">
                <h3 style="color:#f1c40f; font-size:1.8rem; margin-top:0.5rem;">${winner.name}</h3>
                <p class="price" style="font-size:1.4rem;">₹${winner.price}</p>
            `;
            addBtn.style.display = 'block';
            addBtn.onclick = () => {
                addToCart(winner.name, winner.price, winner.img);
                closeAllModals();
            };
        }
    }, 100);
}
