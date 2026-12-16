const products = [
  {id:"mug",name:"Sunday Stoneware Mug",subtitle:"Hand-finished, made for slow mornings",category:"Home",price:649,oldPrice:799,rating:4.9,reviews:128,badge:"Bestseller",image:"https://images.unsplash.com/photo-1514228742587-6b1558fcca3d?auto=format&fit=crop&w=800&q=80"},
  {id:"tote",name:"The Everyday Tote",subtitle:"Room for everything, made to last",category:"Accessories",price:899,oldPrice:null,rating:4.8,reviews:86,badge:"Everyday fave",image:"https://images.unsplash.com/photo-1590874103328-eac38a683ce7?auto=format&fit=crop&w=800&q=80"},
  {id:"candle",name:"Quiet Hours Candle",subtitle:"Cedar, fig & a little bit of calm",category:"Wellness",price:749,oldPrice:null,rating:5.0,reviews:54,badge:"Small batch",image:"https://images.unsplash.com/photo-1603006905003-be475563bc59?auto=format&fit=crop&w=800&q=80"},
  {id:"vase",name:"Sunday Bud Vase",subtitle:"A small home for little wildflowers",category:"Home",price:1199,oldPrice:1399,rating:4.7,reviews:63,badge:"A little lovely",image:"https://images.unsplash.com/photo-1578500494198-246f612d3b3d?auto=format&fit=crop&w=800&q=80"},
  {id:"scarf",name:"Soft Days Cotton Scarf",subtitle:"Light, lovely, and 100% cotton",category:"Accessories",price:1099,oldPrice:null,rating:4.8,reviews:72,badge:"Just in",image:"https://images.unsplash.com/photo-1601924994987-69e26d50dc26?auto=format&fit=crop&w=800&q=80"},
  {id:"journal",name:"The Little Things Journal",subtitle:"For plans, lists & lovely thoughts",category:"Wellness",price:499,oldPrice:null,rating:4.9,reviews:109,badge:"Bestseller",image:"https://images.unsplash.com/photo-1517842645767-c639042777db?auto=format&fit=crop&w=800&q=80"},
  {id:"tray",name:"Terra Everyday Tray",subtitle:"Handmade, no two exactly alike",category:"Home",price:1399,oldPrice:null,rating:4.6,reviews:38,badge:"Handmade",image:"https://images.unsplash.com/photo-1603199506016-b9a594b593c0?auto=format&fit=crop&w=800&q=80"},
  {id:"pouch",name:"Little Things Pouch",subtitle:"A home for the bits & bobs",category:"Accessories",price:599,oldPrice:699,rating:4.8,reviews:91,badge:"Easy favourite",image:"https://images.unsplash.com/photo-1584917865442-de89df76afd3?auto=format&fit=crop&w=800&q=80"}
];
const FREE_SHIPPING = 1499;
const money = amount => new Intl.NumberFormat("en-IN",{style:"currency",currency:"INR",maximumFractionDigits:0}).format(amount);
const grid = document.getElementById("product-grid");
const cart = loadCart();
const wishlist = new Set();
let activeCategory = "All good things";
let query = "";
let toastTimer;

function loadCart() {
  try {
    const saved = JSON.parse(localStorage.getItem("sarthcart-bag") || "{}");
    return saved && typeof saved === "object" && !Array.isArray(saved) ? saved : {};
  } catch (error) {
    console.warn("Could not read the saved shopping bag.", error);
    return {};
  }
}
function saveCart() {
  try {
    localStorage.setItem("sarthcart-bag",JSON.stringify(cart));
  } catch (error) {
    console.warn("Could not save the shopping bag.", error);
    showToast("Your bag couldn't be saved on this device.");
  }
}
function categories() {
  return ["All good things","Home","Accessories","Wellness"];
}
function renderCategories() {
  const tabs = document.getElementById("category-tabs");
  tabs.innerHTML = categories().map(category => `<button class="category-tab${category === activeCategory ? " active" : ""}" data-category="${category}">${category}</button>`).join("");
  tabs.querySelectorAll("button").forEach(button => button.addEventListener("click",() => { activeCategory = button.dataset.category; renderCategories(); renderProducts(); }));
}
function filteredProducts() {
  let list = products.filter(product => (activeCategory === "All good things" || product.category === activeCategory) && `${product.name} ${product.subtitle} ${product.category}`.toLowerCase().includes(query.toLowerCase()));
  const sort = document.getElementById("sort-select").value;
  if (sort === "price-low") list = list.sort((a,b) => a.price - b.price);
  if (sort === "price-high") list = list.sort((a,b) => b.price - a.price);
  if (sort === "rating") list = list.sort((a,b) => b.rating - a.rating);
  return list;
}
function renderProducts() {
  const list = filteredProducts();
  document.getElementById("results-line").textContent = `A few good things (${list.length})`;
  document.getElementById("empty-state").hidden = list.length !== 0;
  grid.hidden = list.length === 0;
  grid.innerHTML = list.map(product => `<article class="product-card">
    <div class="product-image-wrap"><img src="${product.image}" alt="${product.name}" loading="lazy" /><span class="product-badge">${product.badge}</span>
      <button class="wishlist-button${wishlist.has(product.id) ? " active" : ""}" data-wishlist="${product.id}" aria-label="${wishlist.has(product.id) ? "Remove from" : "Add to"} wishlist">${wishlist.has(product.id) ? "♥" : "♡"}</button>
      <button class="quick-add" data-add="${product.id}">Add to bag &nbsp; +</button>
    </div>
    <div class="product-meta"><div class="product-title-row"><h3 class="product-title">${product.name}</h3><span class="product-rating">★ ${product.rating} <span>(${product.reviews})</span></span></div>
      <p class="product-subtitle">${product.subtitle}</p><span class="product-price">${money(product.price)}</span>${product.oldPrice ? `<span class="old-price">${money(product.oldPrice)}</span>` : ""}
    </div>
  </article>`).join("");
  grid.querySelectorAll("[data-add]").forEach(button => button.addEventListener("click",() => addToCart(button.dataset.add)));
  grid.querySelectorAll("[data-wishlist]").forEach(button => button.addEventListener("click",() => {
    const id = button.dataset.wishlist;
    if (wishlist.has(id)) { wishlist.delete(id); showToast("Removed from your wishlist"); }
    else { wishlist.add(id); showToast("Saved for a little later"); }
    renderProducts();
  }));
}
function cartCount() {
  return Object.values(cart).reduce((sum,quantity) => sum + quantity,0);
}
function subtotal() {
  return Object.entries(cart).reduce((sum,[id,quantity]) => sum + (products.find(product => product.id === id)?.price || 0) * quantity,0);
}
function addToCart(id) {
  cart[id] = (cart[id] || 0) + 1;
  saveCart();
  renderCart();
  showToast(`${products.find(product => product.id === id).name} added to your bag`);
}
function updateQuantity(id,delta) {
  cart[id] = (cart[id] || 0) + delta;
  if (cart[id] <= 0) delete cart[id];
  saveCart();
  renderCart();
}
function renderCart() {
  const count = cartCount();
  const total = subtotal();
  document.getElementById("cart-count").textContent = count;
  document.getElementById("drawer-count").textContent = `(${count})`;
  document.getElementById("cart-subtotal").textContent = money(total);
  document.getElementById("cart-empty").hidden = count !== 0;
  document.getElementById("cart-footer").hidden = count === 0;
  document.getElementById("cart-items").innerHTML = Object.entries(cart).map(([id,quantity]) => {
    const product = products.find(item => item.id === id);
    if (!product) return "";
    return `<article class="cart-item"><img src="${product.image}" alt="" /><div><h3>${product.name}</h3><div class="item-price">${money(product.price)}</div><div class="quantity-control"><button data-quantity="${id}" data-delta="-1" aria-label="Decrease quantity">−</button><span>${quantity}</span><button data-quantity="${id}" data-delta="1" aria-label="Increase quantity">+</button></div></div><button class="remove-item" data-remove="${id}">Remove</button></article>`;
  }).join("");
  document.querySelectorAll("[data-quantity]").forEach(button => button.addEventListener("click",() => updateQuantity(button.dataset.quantity,Number(button.dataset.delta))));
  document.querySelectorAll("[data-remove]").forEach(button => button.addEventListener("click",() => { delete cart[button.dataset.remove]; saveCart(); renderCart(); }));
  const remaining = Math.max(0,FREE_SHIPPING-total);
  document.getElementById("shipping-message").textContent = remaining ? `You're ${money(remaining)} away from free delivery` : "Lovely! Your delivery is on us.";
  document.getElementById("shipping-progress-bar").style.width = `${Math.min(100,total/FREE_SHIPPING*100)}%`;
}
function showToast(message) {
  const toast = document.getElementById("toast");
  toast.textContent = message;
  toast.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove("show"),2400);
}
function openCart() {
  document.getElementById("cart-drawer").classList.add("open");
  document.getElementById("cart-drawer").setAttribute("aria-hidden","false");
  document.getElementById("overlay").classList.add("open");
  document.body.style.overflow = "hidden";
}
function closeCart() {
  document.getElementById("cart-drawer").classList.remove("open");
  document.getElementById("cart-drawer").setAttribute("aria-hidden","true");
  document.getElementById("overlay").classList.remove("open");
  document.body.style.overflow = "";
}
document.getElementById("search-input").addEventListener("input",event => { query = event.target.value.trim(); renderProducts(); });
document.getElementById("sort-select").addEventListener("change",renderProducts);
document.getElementById("clear-filters").addEventListener("click",() => { activeCategory = "All good things"; query = ""; document.getElementById("search-input").value = ""; renderCategories(); renderProducts(); });
document.querySelectorAll("[data-nav-category]").forEach(link => link.addEventListener("click",() => { activeCategory = link.dataset.navCategory; renderCategories(); renderProducts(); }));
document.querySelector(".search-toggle").addEventListener("click",() => { document.getElementById("search-input").focus(); document.getElementById("shop").scrollIntoView({behavior:"smooth"}); });
document.querySelector(".cart-trigger").addEventListener("click",openCart);
document.getElementById("close-cart").addEventListener("click",closeCart);
document.getElementById("overlay").addEventListener("click",closeCart);
document.getElementById("continue-shopping").addEventListener("click",() => { closeCart(); document.getElementById("shop").scrollIntoView({behavior:"smooth"}); });
document.getElementById("checkout-button").addEventListener("click",() => {
  closeCart();
  document.getElementById("checkout-item-summary").textContent = `${cartCount()} lovely find${cartCount() === 1 ? "" : "s"}`;
  document.getElementById("checkout-total").textContent = money(subtotal());
  document.getElementById("checkout-dialog").showModal();
});
document.getElementById("close-checkout").addEventListener("click",() => document.getElementById("checkout-dialog").close());
document.getElementById("checkout-form").addEventListener("submit",event => {
  event.preventDefault();
  if (!event.currentTarget.reportValidity()) return;
  const name = new FormData(event.currentTarget).get("name").toString().trim().split(/\s+/)[0];
  document.getElementById("success-message").textContent = `Thanks, ${name}! Your demo order is all set. No payment has been collected.`;
  document.getElementById("checkout-dialog").close();
  document.getElementById("success-dialog").showModal();
  event.currentTarget.reset();
  Object.keys(cart).forEach(id => delete cart[id]);
  saveCart();
  renderCart();
});
document.getElementById("finish-order").addEventListener("click",() => document.getElementById("success-dialog").close());
document.getElementById("success-dialog").addEventListener("click",event => { if (event.target === event.currentTarget) event.currentTarget.close(); });
document.getElementById("newsletter-form").addEventListener("submit",event => {
  event.preventDefault();
  document.getElementById("newsletter-message").textContent = "You're on the list. Look out for a little hello!";
  event.currentTarget.reset();
});
document.getElementById("menu-toggle").addEventListener("click",() => {
  const nav = document.querySelector(".desktop-nav");
  nav.classList.toggle("open");
  document.getElementById("menu-toggle").setAttribute("aria-label",nav.classList.contains("open") ? "Close menu" : "Open menu");
});
document.querySelectorAll(".desktop-nav a").forEach(link => link.addEventListener("click",() => document.querySelector(".desktop-nav").classList.remove("open")));
document.addEventListener("keydown",event => { if (event.key === "Escape" && document.getElementById("cart-drawer").classList.contains("open")) closeCart(); });
renderCategories();
renderProducts();
renderCart();
