/* =========================================================
   ATELIER MEN - script.js
   1 Data, 2 Saved state, 3 Helpers, 4 Rendering,
   5 Cart, 6 Wishlist, 7 Product modal, 8 Event listeners, 9 Start
   ========================================================= */

/* ---------- 1. DATA ----------
   Each product is an object. To use a real photo, put your image in an
   "images" folder and set image: "images/polo-1.jpg". If image is empty,
   a coloured block is shown instead. */
const CATEGORIES = [
  { name: "T-Shirts", color: "#6d655a" },
  { name: "Shirts", color: "#8a8f94" },
  { name: "Polo Shirts", color: "#4f5b52" },
  { name: "Hoodies & Sweatshirts", color: "#3d3d3d" },
  { name: "Sweaters & Knitwear", color: "#9b8a70" },
  { name: "Jackets & Coats", color: "#2b2b2b" },
  { name: "Jeans", color: "#41536b" },
  { name: "Trousers & Chinos", color: "#a39478" },
  { name: "Shorts", color: "#76705f" }
];

const SIZES = ["S", "M", "L", "XL"];

const PRODUCTS = [
  { id: 1, name: "Essential Crew Tee", category: "T-Shirts", price: 2490, color: "#6d655a", image: "", isNew: true, best: true, desc: "Soft 100% combed cotton tee with a clean, relaxed fit." },
  { id: 2, name: "Oxford Button-Down", category: "Shirts", price: 5990, color: "#8a8f94", image: "", isNew: true, best: false, desc: "Classic oxford weave shirt with a button-down collar." },
  { id: 3, name: "Pique Polo", category: "Polo Shirts", price: 3990, color: "#4f5b52", image: "", isNew: true, best: true, desc: "Breathable pique cotton polo with a tailored collar." },
  { id: 4, name: "Heavyweight Hoodie", category: "Hoodies & Sweatshirts", price: 7490, color: "#3d3d3d", image: "", isNew: true, best: true, desc: "Brushed fleece hoodie with a roomy hood and front pocket." },
  { id: 5, name: "Merino Crew Sweater", category: "Sweaters & Knitwear", price: 8990, color: "#9b8a70", image: "", isNew: true, best: false, desc: "Fine-knit merino blend, warm without the bulk." },
  { id: 6, name: "Tailored Wool Coat", category: "Jackets & Coats", price: 18990, color: "#2b2b2b", image: "", isNew: true, best: true, desc: "Single-breasted overcoat in a smooth wool blend." },
  { id: 7, name: "Slim Fit Indigo Jeans", category: "Jeans", price: 6490, color: "#41536b", image: "", isNew: true, best: true, desc: "Stretch denim with a slim, tapered leg." },
  { id: 8, name: "Stretch Chinos", category: "Trousers & Chinos", price: 4990, color: "#a39478", image: "", isNew: true, best: false, desc: "Everyday chinos with a smart, comfortable stretch." },
  { id: 9, name: "Linen Camp Shorts", category: "Shorts", price: 3490, color: "#76705f", image: "", isNew: false, best: true, desc: "Lightweight linen blend shorts for warm days." },
  { id: 10, name: "Graphic Boxy Tee", category: "T-Shirts", price: 2990, oldPrice: 3990, color: "#5a5248", image: "", isNew: false, best: false, desc: "Boxy fit tee with a small chest print." },
  { id: 11, name: "Poplin Dress Shirt", category: "Shirts", price: 4490, oldPrice: 5990, color: "#a7adb3", image: "", isNew: false, best: true, desc: "Crisp poplin shirt for work or weekends." },
  { id: 12, name: "Zip Sweatshirt", category: "Hoodies & Sweatshirts", price: 5490, oldPrice: 6990, color: "#4a4a4a", image: "", isNew: false, best: false, desc: "Mid-weight zip-through sweatshirt in soft jersey." },
  { id: 13, name: "Bomber Jacket", category: "Jackets & Coats", price: 12990, color: "#3b4038", image: "", isNew: false, best: true, desc: "Lightweight bomber with ribbed cuffs and hem." },
  { id: 14, name: "Straight Fit Black Jeans", category: "Jeans", price: 6990, oldPrice: 8490, color: "#222222", image: "", isNew: false, best: false, desc: "Straight leg jeans in washed black denim." },
  { id: 15, name: "Cable Knit Cardigan", category: "Sweaters & Knitwear", price: 9490, color: "#8b7d66", image: "", isNew: false, best: false, desc: "Chunky cable knit cardigan with horn buttons." },
  { id: 16, name: "Pleated Trousers", category: "Trousers & Chinos", price: 5790, color: "#6b6558", image: "", isNew: false, best: true, desc: "Relaxed pleated trousers with a tapered ankle." }
];

/* ---------- 2. SAVED STATE ----------
   localStorage keeps data after the page is refreshed. It only stores
   text, so we convert arrays with JSON.stringify and JSON.parse. */
let cart = JSON.parse(localStorage.getItem("atelierCart")) || [];       // [{id, size, qty}]
let wishlist = JSON.parse(localStorage.getItem("atelierWishlist")) || []; // [id, id, ...]
let currentFilter = "new";  // "new", "all", "sale", or a category name
let searchText = "";

function saveData() {
  localStorage.setItem("atelierCart", JSON.stringify(cart));
  localStorage.setItem("atelierWishlist", JSON.stringify(wishlist));
}

/* ---------- 3. HELPERS ---------- */
const $ = (id) => document.getElementById(id); // shortcut for getElementById

function formatPrice(number) {
  return "PKR " + number.toLocaleString("en-PK");
}

function findProduct(id) {
  return PRODUCTS.find((p) => p.id === id);
}

function showToast(message) {
  const toast = $("toast");
  toast.textContent = message;
  toast.classList.add("show");
  setTimeout(() => toast.classList.remove("show"), 2000);
}

// Builds the picture area: a real <img> if available, else a coloured block with text
function imageHTML(product) {
  const img = product.image ? `<img src="${product.image}" alt="${product.name}">` : "";
  return `<div class="product-img" style="background-color:${product.color}" data-open="${product.id}">${img}${product.image ? "" : product.name}</div>`;
}

/* ---------- 4. RENDERING (building HTML from data) ---------- */
function renderMenus() {
  // Clothing dropdown links
  $("clothing-menu").innerHTML = CATEGORIES.map(
    (c) => `<a href="#shop" data-category="${c.name}">${c.name}</a>`
  ).join("");

  // Category cards
  $("category-grid").innerHTML = CATEGORIES.map(
    (c) => `<button class="category-card" style="background:${c.color}" data-category="${c.name}"><span>${c.name}</span></button>`
  ).join("");
}

function productCardHTML(p) {
  const liked = wishlist.includes(p.id) ? "active" : "";
  const saleTag = p.oldPrice ? `<span class="sale-tag">SALE</span>` : "";
  const oldPrice = p.oldPrice ? `<span class="old-price">${formatPrice(p.oldPrice)}</span>` : "";
  return `
    <article class="product-card">
      ${saleTag}
      <button class="wish-btn ${liked}" data-wish="${p.id}" aria-label="Add to wishlist">&#9829;</button>
      ${imageHTML(p)}
      <div class="product-info">
        <p class="product-cat">${p.category}</p>
        <h3 class="product-name">${p.name}</h3>
        <p class="product-price">${formatPrice(p.price)}${oldPrice}</p>
        <button class="add-btn" data-open="${p.id}">Add to Bag</button>
      </div>
    </article>`;
}

// Decides which products to show based on the filter and the search box
function renderProducts() {
  let list = PRODUCTS;

  if (currentFilter === "new") list = list.filter((p) => p.isNew);
  else if (currentFilter === "sale") list = list.filter((p) => p.oldPrice);
  else if (currentFilter !== "all") list = list.filter((p) => p.category === currentFilter);

  if (searchText) {
    list = PRODUCTS.filter((p) =>
      (p.name + " " + p.category).toLowerCase().includes(searchText)
    );
  }

  // Heading text
  const titles = { new: "New arrivals", all: "All products", sale: "Sale" };
  $("shop-title").textContent = searchText ? `Results for "${searchText}"` : (titles[currentFilter] || currentFilter);
  $("clear-filter").classList.toggle("hidden", currentFilter === "new" && !searchText);

  $("product-grid").innerHTML = list.length
    ? list.map(productCardHTML).join("")
    : `<p class="empty-message">No products found. Try another search or category.</p>`;

  $("bestseller-grid").innerHTML = PRODUCTS.filter((p) => p.best).slice(0, 4).map(productCardHTML).join("");
}

function updateCounts() {
  const totalItems = cart.reduce((sum, item) => sum + item.qty, 0);
  $("cart-count").textContent = totalItems;
  $("wishlist-count").textContent = wishlist.length;
}

/* ---------- 5. CART ---------- */
function addToCart(id, size) {
  // If the same product + size is already in the cart, just add 1 to quantity
  const existing = cart.find((item) => item.id === id && item.size === size);
  if (existing) existing.qty++;
  else cart.push({ id: id, size: size, qty: 1 });
  saveData();
  renderCart();
  showToast("Added to bag");
}

function changeQty(id, size, change) {
  const item = cart.find((i) => i.id === id && i.size === size);
  item.qty += change;
  if (item.qty <= 0) removeFromCart(id, size);
  else { saveData(); renderCart(); }
}

function removeFromCart(id, size) {
  cart = cart.filter((i) => !(i.id === id && i.size === size));
  saveData();
  renderCart();
}

function renderCart() {
  if (cart.length === 0) {
    $("cart-items").innerHTML = `<p class="empty-message">Your bag is empty. Add something you like.</p>`;
  } else {
    $("cart-items").innerHTML = cart.map((item) => {
      const p = findProduct(item.id);
      return `
        <div class="cart-row">
          <div class="cart-thumb" style="background-color:${p.color}"></div>
          <div class="cart-details">
            <strong>${p.name}</strong><br>Size: ${item.size} &middot; ${formatPrice(p.price)}
            <div class="qty-controls">
              <button data-qty="-1" data-id="${p.id}" data-size="${item.size}">&minus;</button>
              <span>${item.qty}</span>
              <button data-qty="1" data-id="${p.id}" data-size="${item.size}">+</button>
            </div>
            <button class="remove-btn" data-remove="${p.id}" data-size="${item.size}">Remove</button>
          </div>
        </div>`;
    }).join("");
  }
  const total = cart.reduce((sum, item) => sum + findProduct(item.id).price * item.qty, 0);
  $("cart-total").textContent = formatPrice(total);
  updateCounts();
}

/* ---------- 6. WISHLIST ---------- */
function toggleWishlist(id) {
  if (wishlist.includes(id)) wishlist = wishlist.filter((w) => w !== id);
  else wishlist.push(id);
  saveData();
  renderProducts();
  renderWishlist();
  updateCounts();
}

function renderWishlist() {
  $("wishlist-items").innerHTML = wishlist.length
    ? wishlist.map((id) => {
        const p = findProduct(id);
        return `
          <div class="cart-row">
            <div class="cart-thumb" style="background-color:${p.color}"></div>
            <div class="cart-details">
              <strong>${p.name}</strong><br>${formatPrice(p.price)}<br>
              <button class="remove-btn" data-open="${p.id}">Choose size</button> &middot;
              <button class="remove-btn" data-wish="${p.id}">Remove</button>
            </div>
          </div>`;
      }).join("")
    : `<p class="empty-message">Your wishlist is empty. Tap the heart on any product.</p>`;
}

/* ---------- 7. PRODUCT DETAIL MODAL ---------- */
let selectedSize = "";

function openProduct(id) {
  const p = findProduct(id);
  selectedSize = "";
  $("modal-content").innerHTML = `
    ${imageHTML(p).replace(`data-open="${p.id}"`, "")}
    <div class="modal-text">
      <p class="product-cat">${p.category}</p>
      <h3>${p.name}</h3>
      <p class="product-price">${formatPrice(p.price)}</p>
      <p>${p.desc}</p>
      <p><strong>Select size</strong></p>
      <div class="size-options">
        ${SIZES.map((s) => `<button class="size-btn" data-size-pick="${s}">${s}</button>`).join("")}
      </div>
      <p class="size-error" id="size-error"></p>
      <button class="btn btn-dark full" id="modal-add" data-id="${p.id}">Add to Bag</button>
    </div>`;
  $("product-modal").classList.remove("hidden");
}

/* Open/close helpers for drawers */
function openDrawer(drawerId) {
  closeAll();
  $(drawerId).classList.add("open");
  $("overlay").classList.remove("hidden");
}
function closeAll() {
  $("cart-drawer").classList.remove("open");
  $("wishlist-drawer").classList.remove("open");
  $("overlay").classList.add("hidden");
  $("product-modal").classList.add("hidden");
}

// Changes the filter and scrolls the product section into view
function setFilter(filter) {
  currentFilter = filter;
  searchText = "";
  $("search-input").value = "";
  $("main-nav").classList.remove("open");
  renderProducts();
}

/* ---------- 8. EVENT LISTENERS ---------- */

// One listener on the whole page handles clicks on buttons that are
// created by JavaScript (this technique is called event delegation).
document.addEventListener("click", function (event) {
  const t = event.target;

  if (t.closest("[data-category]")) {
    setFilter(t.closest("[data-category]").dataset.category);
    $("shop").scrollIntoView();
  }
  else if (t.closest("[data-nav]")) {
    const nav = t.closest("[data-nav]").dataset.nav;
    if (nav !== "home") setFilter(nav);
  }
  else if (t.closest("[data-wish]")) toggleWishlist(Number(t.closest("[data-wish]").dataset.wish));
  else if (t.closest("[data-open]")) { closeAll(); openProduct(Number(t.closest("[data-open]").dataset.open)); }
  else if (t.closest("[data-size-pick]")) {
    selectedSize = t.dataset.sizePick;
    document.querySelectorAll(".size-btn").forEach((b) => b.classList.toggle("selected", b === t));
    $("size-error").textContent = "";
  }
  else if (t.id === "modal-add") {
    if (!selectedSize) { $("size-error").textContent = "Please select a size."; return; }
    addToCart(Number(t.dataset.id), selectedSize);
    closeAll();
    openDrawer("cart-drawer");
  }
  else if (t.dataset.qty) changeQty(Number(t.dataset.id), t.dataset.size, Number(t.dataset.qty));
  else if (t.dataset.remove) removeFromCart(Number(t.dataset.remove), t.dataset.size);
  else if (t === $("product-modal")) closeAll(); // click outside the box
});

$("cart-btn").addEventListener("click", () => openDrawer("cart-drawer"));
$("wishlist-btn").addEventListener("click", () => openDrawer("wishlist-drawer"));
$("close-cart").addEventListener("click", closeAll);
$("close-wishlist").addEventListener("click", closeAll);
$("close-modal").addEventListener("click", closeAll);
$("overlay").addEventListener("click", closeAll);
$("clear-filter").addEventListener("click", () => setFilter("new"));
$("checkout-btn").addEventListener("click", () => showToast("Demo store: checkout is not connected"));
document.addEventListener("keydown", (e) => { if (e.key === "Escape") closeAll(); });

// Mobile menu
$("menu-toggle").addEventListener("click", () => $("main-nav").classList.toggle("open"));

// Search: runs every time a letter is typed
$("search-btn").addEventListener("click", () => {
  $("search-bar").classList.toggle("hidden");
  $("search-input").focus();
});
$("search-input").addEventListener("input", (e) => {
  searchText = e.target.value.trim().toLowerCase();
  renderProducts();
  if (searchText) $("shop").scrollIntoView();
});

// Newsletter validation: checks the email looks like name@site.com
$("newsletter-form").addEventListener("submit", (e) => {
  e.preventDefault(); // stop the page from reloading
  const email = $("newsletter-email").value.trim();
  const message = $("newsletter-message");
  const looksValid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);

  if (!looksValid) {
    message.textContent = "Please enter a valid email address, like name@example.com.";
    message.className = "form-message error";
  } else {
    message.textContent = "Thank you for subscribing.";
    message.className = "form-message success";
    $("newsletter-email").value = "";
  }
});

/* ---------- HERO SLIDER ----------
   Shows one slide at a time by moving the "active" class.
   currentSlide is the index (0, 1, 2) of the slide being shown. */
const slides = document.querySelectorAll(".slide");
let currentSlide = 0;
let sliderTimer;

function showSlide(index) {
  // "%" wraps around: after the last slide we go back to the first
  currentSlide = (index + slides.length) % slides.length;
  slides.forEach((slide, i) => slide.classList.toggle("active", i === currentSlide));
  document.querySelectorAll("#slider-dots button").forEach((dot, i) => dot.classList.toggle("active", i === currentSlide));
}

function startAutoSlide() {
  clearInterval(sliderTimer);
  sliderTimer = setInterval(() => showSlide(currentSlide + 1), 5000); // every 5 seconds
}

function setupSlider() {
  // Create one dot button per slide
  $("slider-dots").innerHTML = Array.from(slides).map((s, i) => `<button data-dot="${i}" aria-label="Go to slide ${i + 1}"></button>`).join("");
  $("slider-dots").addEventListener("click", (e) => {
    if (e.target.dataset.dot) { showSlide(Number(e.target.dataset.dot)); startAutoSlide(); }
  });
  $("slide-prev").addEventListener("click", () => { showSlide(currentSlide - 1); startAutoSlide(); });
  $("slide-next").addEventListener("click", () => { showSlide(currentSlide + 1); startAutoSlide(); });
  showSlide(0);
  startAutoSlide();
}

/* ---------- 9. START ---------- */
setupSlider();
renderMenus();
renderProducts();
renderCart();
renderWishlist();
updateCounts();