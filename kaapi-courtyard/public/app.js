
const API_URL = "";

let menuItems = [];
let cart = [];

// FOOD IMAGE MAPPING
const imageMap = {
  "filter coffee": "/images/filtercofee.jpeg",
  "mysore pak": "/images/mysorepak.jpeg",

  "masala chai":
    "https://images.unsplash.com/photo-1571934811356-5cc061b6821f?auto=format&fit=crop&w=700&q=85",

  "idli":
    "https://images.unsplash.com/photo-1589301760014-d929f3979dbc?auto=format&fit=crop&w=700&q=85",

  "ghee podi idli":
    "https://images.unsplash.com/photo-1589301760014-d929f3979dbc?auto=format&fit=crop&w=700&q=85",

  "masala dosa":
    "https://images.unsplash.com/photo-1668236543090-82eba5ee5976?auto=format&fit=crop&w=700&q=85"
};

const fallbackImage =
  "https://images.unsplash.com/photo-1547592180-85f173990554?auto=format&fit=crop&w=700&q=85";

const menuList = document.getElementById("menu-list");
const menuFilters = document.getElementById("menu-filters");
const cartItemsElement = document.getElementById("cart-items");

function safeText(value) {
  return String(value ?? "").replace(/[&<>"']/g, char => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;"
  })[char]);
}

// LOAD MENU
async function loadMenu() {
  try {
    const response = await fetch(`${API_URL}/api/menu`);

    if (!response.ok) throw new Error("Menu could not be loaded.");

    menuItems = await response.json();

    renderFilters();
    renderMenu("All");
  } catch (error) {
    menuList.innerHTML =
      `<p class="error-message">${safeText(error.message)}</p>`;
  }
}

// MENU FILTERS
function renderFilters() {
  const categories = ["All", ...new Set(menuItems.map(item => item.cat))];

  menuFilters.innerHTML = categories.map(category => `
    <button
      class="filter-btn ${category === "All" ? "active" : ""}"
      type="button"
      data-category="${safeText(category)}"
    >${safeText(category)}</button>
  `).join("");

  menuFilters.querySelectorAll(".filter-btn").forEach(button => {
    button.addEventListener("click", () => {
      menuFilters.querySelectorAll(".filter-btn")
        .forEach(item => item.classList.remove("active"));

      button.classList.add("active");
      renderMenu(button.dataset.category);
    });
  });
}

// DISPLAY MENU
function renderMenu(category) {
  const items = category === "All"
    ? menuItems
    : menuItems.filter(item => item.cat === category);

  if (!items.length) {
    menuList.innerHTML =
      `<p class="empty-message">No menu items found.</p>`;
    return;
  }

  menuList.innerHTML = items.map(item => {
    const itemName = item.name.trim().toLowerCase();
    const image = item.image || imageMap[itemName] || fallbackImage;

    return `
      <article class="menu-card">
        <div class="menu-image">
          <img
            src="${safeText(image)}"
            alt="${safeText(item.name)}"
            loading="lazy"
            onerror="this.onerror=null;this.src='${fallbackImage}'"
          >
          <span class="menu-category">${safeText(item.cat)}</span>
        </div>

        <div class="menu-card-content">
          <h3>${safeText(item.name)}</h3>
          <p>${safeText(item.note || "Freshly prepared for you.")}</p>

          <div class="menu-card-bottom">
            <strong>₹${Number(item.price).toFixed(0)}</strong>
            <button
              class="add-btn"
              type="button"
              data-add="${item.id}"
            >+ Add</button>
          </div>
        </div>
      </article>
    `;
  }).join("");

  menuList.querySelectorAll("[data-add]").forEach(button => {
    button.addEventListener("click", () => {
      addToCart(Number(button.dataset.add));
    });
  });
}

// ADD TO CART
function addToCart(id) {
  const item = menuItems.find(menuItem => Number(menuItem.id) === id);
  if (!item) return;

  const existing = cart.find(cartItem => Number(cartItem.id) === id);

  if (existing) {
    existing.quantity += 1;
  } else {
    cart.push({ ...item, quantity: 1 });
  }

  renderCart();
}

// CHANGE QUANTITY
function changeQuantity(id, change) {
  const item = cart.find(cartItem => Number(cartItem.id) === id);
  if (!item) return;

  item.quantity += change;

  if (item.quantity <= 0) {
    cart = cart.filter(cartItem => Number(cartItem.id) !== id);
  }

  renderCart();
}

// DISPLAY CART
function renderCart() {
  const totalItems = cart.reduce(
    (sum, item) => sum + item.quantity, 0
  );

  const totalPrice = cart.reduce(
    (sum, item) => sum + item.price * item.quantity, 0
  );

  document.getElementById("cart-count").textContent = totalItems;
  document.getElementById("cart-item-count").textContent = totalItems;
  document.getElementById("cart-total").textContent = totalPrice.toFixed(0);

  if (!cart.length) {
    cartItemsElement.innerHTML =
      `<p class="empty-message">Your cart is empty. Add something delicious!</p>`;
    return;
  }

  cartItemsElement.innerHTML = cart.map(item => `
    <div class="cart-item">
      <div class="cart-item-info">
        <strong>${safeText(item.name)}</strong>
        <span>₹${Number(item.price).toFixed(0)} each</span>
      </div>

      <div class="quantity-control">
        <button
          type="button"
          data-minus="${item.id}"
          aria-label="Decrease quantity"
        >−</button>

        <span>${item.quantity}</span>

        <button
          type="button"
          data-plus="${item.id}"
          aria-label="Increase quantity"
        >+</button>
      </div>

      <strong>₹${(item.price * item.quantity).toFixed(0)}</strong>
    </div>
  `).join("");

  cartItemsElement.querySelectorAll("[data-minus]").forEach(button => {
    button.addEventListener("click", () => {
      changeQuantity(Number(button.dataset.minus), -1);
    });
  });

  cartItemsElement.querySelectorAll("[data-plus]").forEach(button => {
    button.addEventListener("click", () => {
      changeQuantity(Number(button.dataset.plus), 1);
    });
  });
}

// PLACE FOOD ORDER
document.getElementById("order-form").addEventListener("submit", async event => {
  event.preventDefault();

  const message = document.getElementById("order-message");
  const button = document.getElementById("place-order-btn");

  if (!cart.length) {
    message.textContent = "Please add items to your cart first.";
    message.className = "form-message error-message";
    return;
  }

  const customerName =
    document.getElementById("customer-name").value.trim();

  const customerPhone =
    document.getElementById("customer-phone").value.trim();

  const customerEmail =
    document.getElementById("customer-email").value.trim();

  button.disabled = true;
  button.textContent = "Placing order...";

  try {
    const response = await fetch(`${API_URL}/api/orders`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        customerName,
        customerPhone,
        customerEmail,
        items: cart.map(item => ({
          id: item.id,
          quantity: item.quantity
        }))
      })
    });

    const result = await response.json();

    if (!response.ok) {
      throw new Error(result.message || "Order failed.");
    }

    message.textContent =
      `${result.message} Your order number is ${result.order.orderNumber}.`;

    message.className = "form-message success-message";

    // Make it easy for the customer to track this newly placed order.
    document.getElementById("tracking-order-number").value = result.order.orderNumber;
    document.getElementById("tracking-phone").value = customerPhone;

    cart = [];
    renderCart();
    event.target.reset();

  } catch (error) {
    message.textContent = error.message;
    message.className = "form-message error-message";

  } finally {
    button.disabled = false;
    button.textContent = "Place Order";
  }
});

// CUSTOMER ORDER TRACKING
document.getElementById("tracking-form").addEventListener("submit", async event => {
  event.preventDefault();

  const message = document.getElementById("tracking-message");
  const resultBox = document.getElementById("tracking-result");
  const button = document.getElementById("track-order-btn");

  message.textContent = "";
  message.className = "form-message";
  resultBox.innerHTML = "";
  button.disabled = true;
  button.textContent = "Checking...";

  try {
    const response = await fetch(`${API_URL}/api/orders/track`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        orderNumber: document.getElementById("tracking-order-number").value.trim(),
        customerPhone: document.getElementById("tracking-phone").value.trim()
      })
    });

    const data = await response.json();
    if (!response.ok) throw new Error(data.message || "Unable to find this order.");

    const order = data.order;
    const items = (order.items || []).map(item =>
      `<li><span>${safeText(item.name)} × ${Number(item.quantity)}</span><strong>₹${(Number(item.price) * Number(item.quantity)).toFixed(0)}</strong></li>`
    ).join("");

    const steps = ["New", "Preparing", "Ready", "Completed"];
    const currentIndex = steps.indexOf(order.status);
    const isCancelled = order.status === "Cancelled";

    resultBox.innerHTML = `
      <div class="tracking-card">
        <div class="tracking-card-heading">
          <div><span class="eyebrow">ORDER DETAILS</span><h3>${safeText(order.orderNumber)}</h3></div>
          <span class="status-pill status-${String(order.status).toLowerCase()}">${safeText(order.status)}</span>
        </div>
        <p>Hello, <strong>${safeText(order.customerName)}</strong>. ${isCancelled ? "This order has been cancelled." : "Here is the latest update on your order."}</p>
        ${isCancelled ? "" : `<div class="tracking-steps">${steps.map((step,index) => `<div class="tracking-step ${index <= currentIndex ? "done" : ""}"><span>${index < currentIndex ? "✓" : index + 1}</span><small>${step}</small></div>`).join("")}</div>`}
        <ul class="tracking-items">${items}</ul>
        <div class="tracking-total"><span>Total</span><strong>₹${Number(order.total).toFixed(0)}</strong></div>
        <small class="tracking-updated">Placed: ${new Date(order.createdAt).toLocaleString("en-IN")}${order.updatedAt ? ` · Updated: ${new Date(order.updatedAt).toLocaleString("en-IN")}` : ""}</small>
        <button class="tracking-refresh-btn" type="button" id="tracking-refresh-btn">↻ Refresh order status</button>
      </div>
    `;
    document.getElementById("tracking-refresh-btn").addEventListener("click", () => {
      document.getElementById("tracking-form").requestSubmit();
    });
  } catch (error) {
    message.textContent = error.message;
    message.className = "form-message error-message";
  } finally {
    button.disabled = false;
    button.textContent = "Track Order";
  }
});

// TABLE RESERVATION
document.getElementById("booking-form").addEventListener("submit", async event => {
  event.preventDefault();

  const message = document.getElementById("booking-message");

  const booking = {
    name: document.getElementById("booking-name").value.trim(),
    phone: document.getElementById("booking-phone").value.trim(),
    date: document.getElementById("booking-date").value,
    time: document.getElementById("booking-time").value,
    guests: Number(document.getElementById("booking-guests").value)
  };

  try {
    const response = await fetch(`${API_URL}/api/bookings`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(booking)
    });

    const result = await response.json();

    if (!response.ok) {
      throw new Error(result.message || "Reservation failed.");
    }

    message.textContent = result.message;
    message.className = "form-message success-message";

    event.target.reset();

  } catch (error) {
    message.textContent = error.message;
    message.className = "form-message error-message";
  }
});


// CUSTOMER REVIEWS
function renderReviews(reviews) {
  const list = document.getElementById("reviews-list");
  const summary = document.getElementById("reviews-summary");
  if (!reviews.length) {
    summary.innerHTML = '<p>Be the first to share your experience!</p>';
    list.innerHTML = '<p class="empty-message">No reviews yet. Your feedback could be the first.</p>';
    return;
  }
  const average = reviews.reduce((sum, review) => sum + Number(review.rating || 0), 0) / reviews.length;
  summary.innerHTML = `<strong>${average.toFixed(1)} / 5</strong> <span class="review-stars">${"★".repeat(Math.round(average))}${"☆".repeat(5 - Math.round(average))}</span> <span>Based on ${reviews.length} review${reviews.length === 1 ? "" : "s"}</span>`;
  list.innerHTML = reviews.map(review => `
    <article class="review-card">
      <div class="review-card-top"><strong>${safeText(review.name)}</strong><span class="review-stars">${"★".repeat(Number(review.rating))}${"☆".repeat(5 - Number(review.rating))}</span></div>
      <p>${safeText(review.comment)}</p>
      <small>${new Date(review.createdAt).toLocaleDateString("en-IN", { dateStyle: "medium" })}</small>
    </article>
  `).join("");
}

async function loadReviews() {
  try {
    const response = await fetch(`${API_URL}/api/reviews`);
    if (!response.ok) throw new Error("Reviews could not be loaded.");
    renderReviews(await response.json());
  } catch (error) {
    document.getElementById("reviews-list").innerHTML = `<p class="error-message">${safeText(error.message)}</p>`;
  }
}

document.getElementById("review-form").addEventListener("submit", async event => {
  event.preventDefault();
  const message = document.getElementById("review-message");
  const button = document.getElementById("submit-review-btn");
  button.disabled = true;
  button.textContent = "Submitting...";
  message.textContent = "";
  try {
    const response = await fetch(`${API_URL}/api/reviews`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: document.getElementById("review-name").value.trim(),
        rating: Number(document.getElementById("review-rating").value),
        comment: document.getElementById("review-comment").value.trim()
      })
    });
    const result = await response.json();
    if (!response.ok) throw new Error(result.message || "Review could not be submitted.");
    message.textContent = result.message;
    message.className = "form-message success-message";
    event.target.reset();
    await loadReviews();
  } catch (error) {
    message.textContent = error.message;
    message.className = "form-message error-message";
  } finally {
    button.disabled = false;
    button.textContent = "Submit Review";
  }
});

// MOBILE NAVIGATION
const mobileMenuButton = document.getElementById("mobile-menu-btn");
const mobileNav = document.getElementById("mobile-nav");

mobileMenuButton.addEventListener("click", () => {
  mobileNav.classList.toggle("nav-open");
});

mobileNav.querySelectorAll("a").forEach(link => {
  link.addEventListener("click", () => {
    mobileNav.classList.remove("nav-open");
  });
});

// MINIMUM RESERVATION DATE
const bookingDate = document.getElementById("booking-date");

const today = new Date();

const localDate = new Date(
  today.getTime() - today.getTimezoneOffset() * 60000
).toISOString().split("T")[0];

bookingDate.min = localDate;

// FOOTER YEAR
document.getElementById("current-year").textContent =
  new Date().getFullYear();

// INITIALIZE
loadMenu();
loadReviews();
renderCart();
