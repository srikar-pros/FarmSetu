const defaultCrops = [
  {
    cropName: "Tomato",
    cropType: "Vegetable",
    quantity: "100 kg",
    farmerPrice: 18,
    extraCost: 4,
    location: "Madurai, Tamil Nadu",
    farmerName: "Arun"
  },
  {
    cropName: "Banana",
    cropType: "Fruit",
    quantity: "120 kg",
    farmerPrice: 24,
    extraCost: 5,
    location: "Theni, Tamil Nadu",
    farmerName: "Meena"
  },
  {
    cropName: "Rice",
    cropType: "Grain",
    quantity: "300 kg",
    farmerPrice: 32,
    extraCost: 6,
    location: "Thanjavur, Tamil Nadu",
    farmerName: "Ravi"
  },
  {
    cropName: "Drumstick",
    cropType: "Vegetable",
    quantity: "80 kg",
    farmerPrice: 28,
    extraCost: 4,
    location: "Salem, Tamil Nadu",
    farmerName: "Lakshmi"
  }
];

function initStorage() {
  if (!localStorage.getItem("crops")) {
    localStorage.setItem("crops", JSON.stringify(defaultCrops));
  }
  if (!localStorage.getItem("cart")) {
    localStorage.setItem("cart", JSON.stringify([]));
  }
  if (!localStorage.getItem("username")) {
    localStorage.setItem("username", "Guest");
  }
}
initStorage();

const $ = (id) => document.getElementById(id);
const getCrops = () => JSON.parse(localStorage.getItem("crops")) || [];
const saveCrops = (crops) => localStorage.setItem("crops", JSON.stringify(crops));
const getCart = () => JSON.parse(localStorage.getItem("cart")) || [];
const saveCart = (cart) => localStorage.setItem("cart", JSON.stringify(cart));

const menuToggle = $("menuToggle");
const mainNav = $("mainNav");
if (menuToggle && mainNav) {
  menuToggle.addEventListener("click", () => mainNav.classList.toggle("open"));
}

document.querySelectorAll(".fade-up, .slide-in-right").forEach((el) => {
  const obs = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("in-view");
        obs.unobserve(entry.target);
      }
    });
  }, { threshold: 0.18 });
  obs.observe(el);
});

function setWelcomeText() {
  const username = localStorage.getItem("username") || "Guest";
  if ($("welcomeFarmer")) $("welcomeFarmer").textContent = `Welcome, ${username}`;
  if ($("welcomeCustomer")) $("welcomeCustomer").textContent = `Welcome, ${username}`;
}
setWelcomeText();

function renderFarmerCrops() {
  const container = $("farmerCropList");
  if (!container) return;
  container.innerHTML = "";

  getCrops().forEach((crop) => {
    const customerPrice = Number(crop.farmerPrice) + Number(crop.extraCost);
    const card = document.createElement("article");
    card.className = "crop-card";
    card.innerHTML = `
      <h3>${crop.cropName}</h3>
      <p><strong>Farmer:</strong> ${crop.farmerName}</p>
      <p><strong>Type:</strong> ${crop.cropType}</p>
      <p><strong>Quantity:</strong> ${crop.quantity}</p>
      <p><strong>Farmer price:</strong> ₹${crop.farmerPrice}/kg</p>
      <p><strong>Logistics:</strong> ₹${crop.extraCost}/kg</p>
      <p><strong>Customer price:</strong> ₹${customerPrice}/kg</p>
      <p><strong>Location:</strong> ${crop.location}</p>
    `;
    container.appendChild(card);
  });
}
renderFarmerCrops();

const cropForm = $("cropForm");
if (cropForm) {
  cropForm.addEventListener("submit", (e) => {
    e.preventDefault();
    const cropName = $("cropName").value.trim();
    const cropType = $("cropType").value;
    const quantity = $("quantity").value.trim();
    const farmerPrice = Number($("farmerPrice").value);
    const extraCost = Number($("extraCost").value);
    const location = $("location").value.trim();
    const farmerName = localStorage.getItem("username") || "Farmer";

    const crops = getCrops();
    crops.unshift({ cropName, cropType, quantity, farmerPrice, extraCost, location, farmerName });
    saveCrops(crops);
    renderFarmerCrops();
    cropForm.reset();

    const success = $("successMessage");
    success.textContent = `${cropName} added successfully.`;
    success.style.display = "block";
    setTimeout(() => { success.style.display = "none"; }, 2500);
  });
}

function renderCustomerCrops() {
  const container = $("customerCropList");
  if (!container) return;
  container.innerHTML = "";

  getCrops().forEach((crop, index) => {
    const customerPrice = Number(crop.farmerPrice) + Number(crop.extraCost);
    const card = document.createElement("article");
    card.className = "crop-card";
    card.dataset.name = crop.cropName.toLowerCase();
    card.dataset.type = crop.cropType;
    card.innerHTML = `
      <h3>${crop.cropName}</h3>
      <p><strong>Farmer:</strong> ${crop.farmerName}</p>
      <p><strong>Type:</strong> ${crop.cropType}</p>
      <p><strong>Quantity:</strong> ${crop.quantity}</p>
      <p><strong>Farmer price:</strong> ₹${crop.farmerPrice}/kg</p>
      <p><strong>Transport + maintenance:</strong> ₹${crop.extraCost}/kg</p>
      <p><strong>Customer price:</strong> ₹${customerPrice}/kg</p>
      <p><strong>Location:</strong> ${crop.location}</p>
      <div class="crop-actions">
        <button class="btn btn-primary add-cart-btn" data-index="${index}">Add to cart</button>
      </div>
    `;
    container.appendChild(card);
  });
}
renderCustomerCrops();

document.addEventListener("click", (e) => {
  if (e.target.classList.contains("add-cart-btn")) {
    const idx = Number(e.target.dataset.index);
    const item = getCrops()[idx];
    const cart = getCart();
    cart.push(item);
    saveCart(cart);
    alert(`${item.cropName} added to cart.`);
  }
});

function filterCrops() {
  const searchValue = $("searchInput") ? $("searchInput").value.toLowerCase() : "";
  const typeValue = $("filterType") ? $("filterType").value : "all";
  document.querySelectorAll("#customerCropList .crop-card").forEach((card) => {
    const name = card.dataset.name;
    const type = card.dataset.type;
    const okName = name.includes(searchValue);
    const okType = typeValue === "all" || type === typeValue;
    card.style.display = okName && okType ? "flex" : "none";
  });
}
if ($("searchInput")) $("searchInput").addEventListener("input", filterCrops);
if ($("filterType")) $("filterType").addEventListener("change", filterCrops);

function renderCart() {
  const cartItems = $("cartItems");
  const cartTotal = $("cartTotal");
  if (!cartItems || !cartTotal) return;

  const cart = getCart();
  cartItems.innerHTML = "";
  let total = 0;

  if (cart.length === 0) {
    cartItems.innerHTML = `<div class="list-item"><p>Your cart is empty.</p></div>`;
    cartTotal.textContent = "Total: ₹0";
    return;
  }

  cart.forEach((item, index) => {
    const itemTotal = Number(item.farmerPrice) + Number(item.extraCost);
    total += itemTotal;
    const row = document.createElement("div");
    row.className = "cart-item";
    row.innerHTML = `
      <h3>${item.cropName}</h3>
      <p><strong>Farmer:</strong> ${item.farmerName}</p>
      <p><strong>Price:</strong> ₹${itemTotal}/kg</p>
      <p><strong>Location:</strong> ${item.location}</p>
      <div class="action-row">
        <button class="btn btn-danger remove-cart-btn" data-cart-index="${index}">Remove</button>
      </div>
    `;
    cartItems.appendChild(row);
  });
  cartTotal.textContent = `Total: ₹${total}`;
}
renderCart();

document.addEventListener("click", (e) => {
  if (e.target.classList.contains("remove-cart-btn")) {
    const idx = Number(e.target.dataset.cartIndex);
    const cart = getCart();
    cart.splice(idx, 1);
    saveCart(cart);
    renderCart();
  }
});

if ($("clearCartBtn")) {
  $("clearCartBtn").addEventListener("click", () => {
    saveCart([]);
    renderCart();
  });
}

function renderSummary() {
  const items = $("summaryItems");
  if (!items) return;
  const cart = getCart();
  items.innerHTML = "";

  let farmerTotal = 0;
  let logisticsTotal = 0;
  let grandTotal = 0;

  if (cart.length === 0) {
    items.innerHTML = `<div class="list-item"><p>No items in cart.</p></div>`;
  }

  cart.forEach((item) => {
    farmerTotal += Number(item.farmerPrice);
    logisticsTotal += Number(item.extraCost);
    grandTotal += Number(item.farmerPrice) + Number(item.extraCost);

    const row = document.createElement("div");
    row.className = "summary-item";
    row.innerHTML = `
      <h3>${item.cropName}</h3>
      <p>Farmer price: ₹${item.farmerPrice}/kg</p>
      <p>Logistics: ₹${item.extraCost}/kg</p>
      <p>Total: ₹${Number(item.farmerPrice) + Number(item.extraCost)}/kg</p>
    `;
    items.appendChild(row);
  });

  if ($("summaryFarmerTotal")) $("summaryFarmerTotal").textContent = `Farmer Total: ₹${farmerTotal}`;
  if ($("summaryLogisticsTotal")) $("summaryLogisticsTotal").textContent = `Transport + Maintenance: ₹${logisticsTotal}`;
  if ($("summaryGrandTotal")) $("summaryGrandTotal").textContent = `Grand Total: ₹${grandTotal}`;
}
renderSummary();

if ($("placeOrderBtn")) {
  $("placeOrderBtn").addEventListener("click", () => {
    const msg = $("orderPlacedMsg");
    msg.textContent = "Demo order placed successfully.";
    msg.style.display = "block";
    saveCart([]);
    setTimeout(() => { window.location.href = "customer.html"; }, 1400);
  });
}

const chatToggle = $("chatToggle");
const chatBox = $("chatBox");
const chatMessages = $("chatMessages");
const chatInput = $("chatInput");
const sendChat = $("sendChat");
if (chatToggle && chatBox) {
  chatToggle.addEventListener("click", () => chatBox.classList.toggle("hidden"));
}

function getBotReply(message) {
  const text = message.toLowerCase();
  if (text.includes("price")) return "Prices show farmer price plus only transport and maintenance.";
  if (text.includes("sell") || text.includes("list")) return "Use the farmer dashboard to add crop name, quantity, price, and location.";
  if (text.includes("buy") || text.includes("cart")) return "Open the customer dashboard, add items to cart, then check the summary page.";
  if (text.includes("delivery") || text.includes("transport")) return "This demo includes only basic logistics costs, not full real-world delivery handling.";
  if (text.includes("hello") || text.includes("hi") || text.includes("vanakkam")) return "Hello! I can help with buying, selling, pricing, and cart details.";
  return "Try asking about price, crop listing, delivery, or cart.";
}

function sendUserMessage() {
  if (!chatInput || !chatMessages) return;
  const message = chatInput.value.trim();
  if (!message) return;

  const userMsg = document.createElement("div");
  userMsg.className = "user-msg";
  userMsg.textContent = message;
  chatMessages.appendChild(userMsg);

  const botMsg = document.createElement("div");
  botMsg.className = "bot-msg";
  botMsg.textContent = getBotReply(message);
  chatMessages.appendChild(botMsg);

  chatInput.value = "";
  chatMessages.scrollTop = chatMessages.scrollHeight;
}
if (sendChat) sendChat.addEventListener("click", sendUserMessage);
if (chatInput) chatInput.addEventListener("keydown", (e) => {
  if (e.key === "Enter") {
    e.preventDefault();
    sendUserMessage();
  }
});
