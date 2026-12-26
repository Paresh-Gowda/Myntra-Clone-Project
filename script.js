"use strict";

/* ========================================
   PRODUCT DATA
======================================== */

const products = [
  { id: 1, name: "Casual Wear", category: "Men", price: 799, original: 1499 },
  {
    id: 2,
    name: "Women's Fashion",
    category: "Women",
    price: 999,
    original: 1999,
  },
  {
    id: 3,
    name: "Premium Clothing",
    category: "Men",
    price: 1299,
    original: 2499,
  },
  {
    id: 4,
    name: "Ethnic Wear",
    category: "Women",
    price: 1499,
    original: 2999,
  },
  {
    id: 5,
    name: "Kids Collection",
    category: "Kids",
    price: 599,
    original: 999,
  },
  {
    id: 6,
    name: "Lifestyle Essentials",
    category: "Home & Living",
    price: 899,
    original: 1599,
  },
  {
    id: 7,
    name: "Beauty Collection",
    category: "Beauty",
    price: 499,
    original: 999,
  },
  { id: 8, name: "Streetwear", category: "Men", price: 1199, original: 2199 },
  {
    id: 9,
    name: "Women's Collection",
    category: "Women",
    price: 899,
    original: 1799,
  },
  {
    id: 10,
    name: "Everyday Fashion",
    category: "Kids",
    price: 699,
    original: 1299,
  },
  {
    id: 11,
    name: "Home Accessories",
    category: "Home & Living",
    price: 1099,
    original: 1999,
  },
  {
    id: 12,
    name: "Personal Care",
    category: "Beauty",
    price: 399,
    original: 799,
  },
].map((product) => ({
  ...product,
  image: `images/offers/${product.id}.png`,
}));

/* ========================================
   CATEGORY DATA
======================================== */

const categories = [
  { id: 1, name: "Size-Inclusive Styles", department: "Women" },
  { id: 2, name: "Home Decor", department: "Home & Living" },
  { id: 3, name: "Sleepwear", department: "Women" },
  { id: 4, name: "Footwear", department: null },
  { id: 5, name: "Jewellery", department: null },
  { id: 6, name: "Ethnic Wear", department: "Men" },
  { id: 7, name: "Workwear", department: "Men" },
  { id: 8, name: "Handbags", department: null },
  { id: 9, name: "Innerwear", department: null },
  { id: 10, name: "Office Wear", department: "Women" },
].map((category) => ({
  ...category,
  image: `images/categories/${category.id}.jpg`,
}));

const filters = ["All", "Men", "Women", "Kids", "Home & Living", "Beauty"];

/* ========================================
   DOM ELEMENTS
======================================== */

const $ = (selector) => document.querySelector(selector);

const offersGrid = $("#offersGrid");
const categoriesGrid = $("#categoriesGrid");

const searchInput = $("#searchInput");
const sortSelect = $("#sortSelect");

const dialog = $("#shoppingDialog");
const dialogTitle = $("#dialogTitle");
const dialogContent = $("#dialogContent");

const menuToggle = $("#menuToggle");
const navBar = $("#navBar");

let selectedCategory = "All";
let currentDialog = "";
let toastTimer;

/* ========================================
   LOCAL STORAGE
======================================== */

function loadStorage(key, fallback) {
  try {
    const value = JSON.parse(localStorage.getItem(key));

    return Array.isArray(value) ? value : fallback;
  } catch {
    return fallback;
  }
}

let wishlist = [
  ...new Set(
    loadStorage("wishlist", []).filter((id) =>
      products.some((product) => product.id === id),
    ),
  ),
];

let bag = loadStorage("bag", []).filter(
  (item) =>
    item &&
    products.some((product) => product.id === item.id) &&
    Number.isInteger(item.quantity) &&
    item.quantity > 0 &&
    item.quantity <= 99,
);

function saveStorage() {
  try {
    localStorage.setItem("wishlist", JSON.stringify(wishlist));
    localStorage.setItem("bag", JSON.stringify(bag));
  } catch {
    // Shopping functionality remains available in memory.
  }

  updateCounts();
}

/* ========================================
   HELPER FUNCTIONS
======================================== */

function getProduct(id) {
  return products.find((product) => product.id === id);
}

function formatPrice(price) {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(price);
}

function showToast(message) {
  const toast = $("#toast");

  toast.textContent = message;
  toast.classList.add("active");

  clearTimeout(toastTimer);

  toastTimer = setTimeout(() => {
    toast.classList.remove("active");
  }, 2500);
}

function updateCounts() {
  const wishlistCount = $("#wishlistCount");
  const bagCount = $("#bagCount");

  const totalItems = bag.reduce((total, item) => total + item.quantity, 0);

  wishlistCount.textContent = wishlist.length;
  wishlistCount.hidden = wishlist.length === 0;

  bagCount.textContent = totalItems;
  bagCount.hidden = totalItems === 0;
}

/* ========================================
   FILTERS
======================================== */

function renderFilters() {
  $("#filterButtons").innerHTML = filters
    .map(
      (category) => `

        <button
            class="filter-button ${selectedCategory === category ? "active" : ""}"
            data-category="${category}"
            aria-pressed="${selectedCategory === category}"
        >
            ${category}
        </button>

    `,
    )
    .join("");

  document.querySelectorAll(".nav-bar button").forEach((button) => {
    button.classList.toggle(
      "active",
      button.dataset.category === selectedCategory,
    );
  });
}

function getFilteredProducts() {
  const search = searchInput.value.trim().toLowerCase();

  const result = products.filter((product) => {
    const matchesCategory =
      selectedCategory === "All" || product.category === selectedCategory;

    const matchesSearch = `
            ${product.name} ${product.category}
        `
      .toLowerCase()
      .includes(search);

    return matchesCategory && matchesSearch;
  });

  if (sortSelect.value === "low") {
    result.sort((a, b) => a.price - b.price);
  }

  if (sortSelect.value === "high") {
    result.sort((a, b) => b.price - a.price);
  }

  return result;
}

/* ========================================
   RENDER PRODUCTS
======================================== */

function renderProducts() {
  const filteredProducts = getFilteredProducts();

  $("#resultCount").textContent = `${filteredProducts.length} products found`;

  $("#emptyState").hidden = filteredProducts.length > 0;

  offersGrid.innerHTML = filteredProducts
    .map((product, index) => {
      const isWishlisted = wishlist.includes(product.id);

      return `

            <article
                class="product-card"
                style="--delay: ${index * 45}ms"
            >

                <button
                    class="product-image"
                    data-action="preview"
                    data-id="${product.id}"
                    aria-label="View ${product.name}"
                >

                    <img
                        class="sale-item"
                        src="${product.image}"
                        alt="${product.name}"
                        loading="lazy"
                    >

                </button>

                <button
                    class="wishlist-icon ${isWishlisted ? "active" : ""}"
                    data-action="wishlist"
                    data-id="${product.id}"
                    aria-pressed="${isWishlisted}"
                    aria-label="Wishlist ${product.name}"
                >

                    <span class="material-symbols-outlined">
                        favorite
                    </span>

                </button>

                <div class="product-info">

                    <h3>${product.name}</h3>

                    <p class="product-category">
                        ${product.category}
                    </p>

                    <span class="price">
                        ${formatPrice(product.price)}
                    </span>

                    <span class="original-price">
                        ${formatPrice(product.original)}
                    </span>

                    <button
                        class="add-to-bag"
                        data-action="add"
                        data-id="${product.id}"
                    >
                        ADD TO BAG
                    </button>

                </div>

            </article>

        `;
    })
    .join("");
}

/* ========================================
   RENDER CATEGORIES
======================================== */

function renderCategories() {
  categoriesGrid.innerHTML = categories
    .map(
      (category) => `

        <button
            class="category-card reveal"
            data-collection="${category.id}"
            aria-label="Explore ${category.name}"
        >

            <div class="category-image-wrapper">

                <img
                    src="${category.image}"
                    alt="${category.name}"
                    loading="lazy"
                >

            </div>

            <div class="category-details">

                <h3>${category.name}</h3>

                <span class="material-symbols-outlined category-arrow">
                    arrow_forward
                </span>

            </div>

        </button>

    `,
    )
    .join("");
}

/* ========================================
   CATEGORY NAVIGATION
======================================== */

function selectCategory(category, scroll = false) {
  if (!filters.includes(category)) return;

  selectedCategory = category;

  if (scroll) {
    searchInput.value = "";
  }

  renderFilters();
  renderProducts();
  closeMenu();

  if (scroll) {
    $("#offers").scrollIntoView({
      behavior: "smooth",
      block: "start",
    });
  }
}

/* ========================================
   SEARCH & SORT
======================================== */

searchInput.addEventListener("input", () => {
  selectedCategory = "All";

  renderFilters();
  renderProducts();
});

searchInput.addEventListener("keydown", (event) => {
  if (event.key === "Enter") {
    $("#offers").scrollIntoView({
      behavior: "smooth",
    });
  }
});

sortSelect.addEventListener("change", renderProducts);

$("#resetFilters").addEventListener("click", () => {
  searchInput.value = "";
  sortSelect.value = "default";

  selectCategory("All");
});

/* ========================================
   WISHLIST
======================================== */

function toggleWishlist(id) {
  if (!getProduct(id)) return;

  if (wishlist.includes(id)) {
    wishlist = wishlist.filter((item) => item !== id);

    showToast("Removed from wishlist");
  } else {
    wishlist.push(id);

    showToast("Added to wishlist");
  }

  saveStorage();

  document.querySelectorAll(".wishlist-icon").forEach((button) => {
    const saved = wishlist.includes(Number(button.dataset.id));

    button.classList.toggle("active", saved);
    button.setAttribute("aria-pressed", String(saved));
  });

  if (dialog.open && currentDialog === "wishlist") {
    renderWishlist();
  }
}

function renderWishlist() {
  dialogTitle.textContent = "My Wishlist";

  if (wishlist.length === 0) {
    dialogContent.innerHTML = `

            <div class="empty-state">

                <span class="material-symbols-outlined">
                    favorite_border
                </span>

                <h3>Your wishlist is empty</h3>

                <p>Save your favourite products here.</p>

            </div>

        `;

    return;
  }

  dialogContent.innerHTML = wishlist
    .map((id) => {
      const product = getProduct(id);

      return `

            <div class="cart-item">

                <img
                    src="${product.image}"
                    alt="${product.name}"
                >

                <div class="cart-details">

                    <h3>${product.name}</h3>

                    <p>${formatPrice(product.price)}</p>

                    <button
                        class="add-to-bag"
                        data-action="add"
                        data-id="${id}"
                    >
                        ADD TO BAG
                    </button>

                    <button
                        class="remove-button"
                        data-action="wishlist"
                        data-id="${id}"
                    >
                        Remove
                    </button>

                </div>

            </div>

        `;
    })
    .join("");
}

/* ========================================
   SHOPPING BAG
======================================== */

function addToBag(id) {
  if (!getProduct(id)) return;

  const existing = bag.find((item) => item.id === id);

  if (existing) {
    existing.quantity = Math.min(existing.quantity + 1, 99);
  } else {
    bag.push({
      id,
      quantity: 1,
    });
  }

  saveStorage();

  if (dialog.open) {
    openDialog("bag");
  } else {
    showToast("Added to shopping bag");
  }
}

function changeQuantity(id, amount) {
  const item = bag.find((item) => item.id === id);

  if (!item) return;

  item.quantity = Math.min(item.quantity + amount, 99);

  if (item.quantity <= 0) {
    bag = bag.filter((product) => product.id !== id);
  }

  saveStorage();
  renderBag();

  const action = amount > 0 ? "increase" : "decrease";

  const updatedButton = dialogContent.querySelector(
    `[data-action="${action}"][data-id="${id}"]`,
  );

  (updatedButton || $("#closeDialog")).focus();
}

function removeFromBag(id) {
  bag = bag.filter((item) => item.id !== id);

  saveStorage();
  renderBag();

  $("#closeDialog").focus();

  showToast("Removed from shopping bag");
}

function renderBag() {
  dialogTitle.textContent = "Shopping Bag";

  if (bag.length === 0) {
    dialogContent.innerHTML = `

            <div class="empty-state">

                <span class="material-symbols-outlined">
                    shopping_bag
                </span>

                <h3>Your bag is empty</h3>

                <p>Explore the collection to find something you love.</p>

            </div>

            <button
                class="primary-button"
                data-action="continue"
            >
                CONTINUE SHOPPING
            </button>

        `;

    return;
  }

  let total = 0;

  const cartHTML = bag
    .map((item) => {
      const product = getProduct(item.id);

      const subtotal = product.price * item.quantity;

      total += subtotal;

      return `

            <div class="cart-item">

                <img
                    src="${product.image}"
                    alt="${product.name}"
                >

                <div class="cart-details">

                    <h3>${product.name}</h3>

                    <p>${formatPrice(subtotal)}</p>

                    <div class="quantity-control">

                        <button
                            data-action="decrease"
                            data-id="${item.id}"
                            aria-label="Decrease quantity"
                        >
                            −
                        </button>

                        <span>${item.quantity}</span>

                        <button
                            data-action="increase"
                            data-id="${item.id}"
                            aria-label="Increase quantity"
                        >
                            +
                        </button>

                    </div>

                    <button
                        class="remove-button"
                        data-action="remove"
                        data-id="${item.id}"
                    >
                        Remove
                    </button>

                </div>

            </div>

        `;
    })
    .join("");

  dialogContent.innerHTML = `

        ${cartHTML}

        <div class="cart-total">

            <span>Total Amount</span>

            <span>${formatPrice(total)}</span>

        </div>

        <button
            class="primary-button"
            data-action="continue"
        >
            CONTINUE SHOPPING
        </button>

        <p class="demo-note">
            This is a frontend demonstration.
            No actual orders or payments are processed.
        </p>

    `;
}

/* ========================================
   PRODUCT PREVIEW
======================================== */

function renderPreview(id) {
  const product = getProduct(id);

  if (!product) return;

  dialogTitle.textContent = "Product Details";

  dialogContent.innerHTML = `

        <img
            class="product-preview"
            src="${product.image}"
            alt="${product.name}"
        >

        <div class="preview-details">

            <h3>${product.name}</h3>

            <p>${product.category}</p>

            <p class="price">

                ${formatPrice(product.price)}

                <span class="original-price">
                    ${formatPrice(product.original)}
                </span>

            </p>

            <button
                class="primary-button"
                data-action="add"
                data-id="${id}"
            >
                ADD TO BAG
            </button>

        </div>

    `;
}

/* ========================================
   COLLECTION PREVIEW
======================================== */

function openCollection(id) {
  const category = categories.find((item) => item.id === id);

  if (!category) return;

  currentDialog = "collection";

  dialogTitle.textContent = category.name;

  dialogContent.innerHTML = `

        <img
            class="product-preview"
            src="${category.image}"
            alt="${category.name}"
        >

        <div class="preview-details">

            <h3>${category.name}</h3>

            <button
                class="primary-button"
                data-collection-browse="${category.department || "All"}"
            >

                ${
                  category.department
                    ? `EXPLORE ${category.department.toUpperCase()}`
                    : "EXPLORE ALL OFFERS"
                }

            </button>

        </div>

    `;

  if (!dialog.open) {
    dialog.showModal();
  }

  $("#closeDialog").focus();
}

/* ========================================
   PROFILE
======================================== */

function renderProfile() {
  dialogTitle.textContent = "My Profile";

  dialogContent.innerHTML = `

        <div class="empty-state">

            <span class="material-symbols-outlined">
                person
            </span>

            <h3>Welcome, Shopper!</h3>

            <p>Explore your saved items and shopping bag.</p>

        </div>

        <button
            class="primary-button"
            data-action="open-wishlist"
        >
            VIEW WISHLIST
        </button>

        <button
            class="add-to-bag"
            data-action="open-bag"
        >
            VIEW SHOPPING BAG
        </button>

        <p class="demo-note">
            Account authentication is not connected to a backend.
        </p>

    `;
}

/* ========================================
   DIALOG CONTROLS
======================================== */

function openDialog(type, id = null) {
  if (type === "preview" && !getProduct(id)) return;

  currentDialog = type;

  switch (type) {
    case "wishlist":
      renderWishlist();
      break;

    case "bag":
      renderBag();
      break;

    case "profile":
      renderProfile();
      break;

    case "preview":
      renderPreview(id);
      break;
  }

  if (!dialog.open) {
    dialog.showModal();
  }

  $("#closeDialog").focus();
}

$("#closeDialog").addEventListener("click", () => {
  dialog.close();
});

dialog.addEventListener("click", (event) => {
  if (event.target === dialog) {
    dialog.close();
  }
});

dialog.addEventListener("close", () => {
  currentDialog = "";
});

$("#profileButton").addEventListener("click", () => {
  openDialog("profile");
});

$("#wishlistButton").addEventListener("click", () => {
  openDialog("wishlist");
});

$("#bagButton").addEventListener("click", () => {
  openDialog("bag");
});

/* ========================================
   FOOTER ACTIONS
======================================== */

$("#footerProfile").addEventListener("click", () => {
  openDialog("profile");
});

$("#footerWishlist").addEventListener("click", () => {
  openDialog("wishlist");
});

$("#footerBag").addEventListener("click", () => {
  openDialog("bag");
});

/* ========================================
   GLOBAL CLICK EVENTS
======================================== */

document.addEventListener("click", (event) => {
  // CATEGORY FILTERS

  const categoryButton = event.target.closest("[data-category]");

  if (categoryButton) {
    const isFilter = categoryButton.classList.contains("filter-button");

    selectCategory(categoryButton.dataset.category, !isFilter);

    if (isFilter) {
      $(".filter-button.active")?.focus();
    }
  }

  // CATEGORY COLLECTION

  const collection = event.target.closest("[data-collection]");

  if (collection) {
    openCollection(Number(collection.dataset.collection));

    return;
  }

  // BROWSE COLLECTION

  const browseButton = event.target.closest("[data-collection-browse]");

  if (browseButton) {
    dialog.close();

    selectCategory(browseButton.dataset.collectionBrowse, true);

    return;
  }

  // PRODUCT ACTIONS

  const button = event.target.closest("[data-action]");

  if (!button) return;

  const id = Number(button.dataset.id);

  switch (button.dataset.action) {
    case "wishlist":
      toggleWishlist(id);
      break;

    case "add":
      addToBag(id);
      break;

    case "preview":
      openDialog("preview", id);
      break;

    case "increase":
      changeQuantity(id, 1);
      break;

    case "decrease":
      changeQuantity(id, -1);
      break;

    case "remove":
      removeFromBag(id);
      break;

    case "continue":
      dialog.close();
      break;

    case "open-wishlist":
      openDialog("wishlist");
      break;

    case "open-bag":
      openDialog("bag");
      break;
  }
});

/* ========================================
   MOBILE NAVIGATION
======================================== */

menuToggle.addEventListener("click", () => {
  const isOpen = navBar.classList.toggle("active");

  menuToggle.setAttribute("aria-expanded", String(isOpen));

  menuToggle.setAttribute("aria-label", isOpen ? "Close menu" : "Open menu");

  menuToggle.querySelector(".material-symbols-outlined").textContent = isOpen
    ? "close"
    : "menu";
});

function closeMenu() {
  navBar.classList.remove("active");

  menuToggle.setAttribute("aria-expanded", "false");

  menuToggle.setAttribute("aria-label", "Open menu");

  menuToggle.querySelector(".material-symbols-outlined").textContent = "menu";
}

document.addEventListener("click", (event) => {
  if (!event.target.closest(".header")) {
    closeMenu();
  }
});

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape") {
    closeMenu();
  }
});

window.addEventListener("resize", () => {
  if (window.innerWidth > 1000) {
    closeMenu();
  }
});

/* ========================================
   SCROLL REVEAL ANIMATIONS
======================================== */

function initializeAnimations() {
  if (
    !("IntersectionObserver" in window) ||
    window.matchMedia("(prefers-reduced-motion: reduce)").matches
  ) {
    return;
  }

  document.documentElement.classList.add("js-enabled");

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("visible");

          observer.unobserve(entry.target);
        }
      });
    },
    {
      threshold: 0.1,
    },
  );

  document.querySelectorAll(".reveal").forEach((element) => {
    observer.observe(element);
  });
}

/* ========================================
   HEADER SCROLL EFFECT
======================================== */

function handleScroll() {
  $("#header").classList.toggle("scrolled", window.scrollY > 20);

  $("#backToTop").classList.toggle("active", window.scrollY > 350);
}

window.addEventListener("scroll", handleScroll, {
  passive: true,
});

/* ========================================
   BACK TO TOP
======================================== */

$("#backToTop").addEventListener("click", () => {
  window.scrollTo({
    top: 0,
    behavior: "smooth",
  });
});

/* ========================================
   INITIALIZE APPLICATION
======================================== */

renderFilters();
renderProducts();
renderCategories();
updateCounts();
initializeAnimations();
handleScroll();
