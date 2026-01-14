const $ = (q) => document.querySelector(q);

const navToggle = $("#navToggle");
const navList = $("#navList");

const openSearch = $("#openSearch");
const searchBox = $("#searchBox");
const searchInput = $("#searchInput");
const clearSearch = $("#clearSearch");

const productGrid = $("#productGrid");
const mensGrid = $("#mensGrid");

const filterCategory = $("#filterCategory");
const sortBy = $("#sortBy");

const cartDrawer = $("#cartDrawer");
const openCart = $("#openCart");
const closeCart = $("#closeCart");
const cartItemsEl = $("#cartItems");
const cartTotalEl = $("#cartTotal");
const cartCountEl = $("#cartCount");
const clearCartBtn = $("#clearCart");
const checkoutWhats = $("#checkoutWhats");

$("#year").textContent = new Date().getFullYear();

navToggle?.addEventListener("click", () => {
  navList.classList.toggle("is-open");
});

openSearch.addEventListener("click", () => {
  const isHidden = searchBox.hasAttribute("hidden");
  if (isHidden) {
    searchBox.removeAttribute("hidden");
    searchInput.focus();
  } else {
    searchBox.setAttribute("hidden", "");
  }
});

clearSearch.addEventListener("click", () => {
  searchInput.value = "";
  render();
});

openCart.addEventListener("click", () => openDrawer());
closeCart.addEventListener("click", () => closeDrawer());
cartDrawer.addEventListener("click", (e) => {
  if (e.target === cartDrawer) closeDrawer();
});

function openDrawer(){
  cartDrawer.classList.add("is-open");
  cartDrawer.setAttribute("aria-hidden", "false");
  renderCart();
}
function closeDrawer(){
  cartDrawer.classList.remove("is-open");
  cartDrawer.setAttribute("aria-hidden", "true");
}

const shoes = [
  { id:"s1", name:"Tênis Evolution Run", category:"tenis", price:299.9, tag:"Novo" },
  { id:"s2", name:"Tênis Street Classic", category:"casual", price:249.9, tag:"Destaque" },
  { id:"s3", name:"Tênis Performance Pro", category:"esportivo", price:379.9, tag:"Top" },
  { id:"s4", name:"Tênis Casual Minimal", category:"casual", price:229.9, tag:"Leve" },
  { id:"s5", name:"Tênis Runner Max", category:"tenis", price:349.9, tag:"Novo" },
  { id:"s6", name:"Tênis Treino Flex", category:"esportivo", price:319.9, tag:"Conforto" },
  { id:"s7", name:"Tênis Urban Black", category:"casual", price:269.9, tag:"Premium" },
  { id:"s8", name:"Tênis Speed Lite", category:"tenis", price:289.9, tag:"Oferta" },
];

const mens = [
  { id:"m1", name:"Camiseta Masculina Basic Premium", category:"roupa", price:89.9, tag:"Algodão" },
  { id:"m2", name:"Bermuda Masculina Comfort", category:"roupa", price:119.9, tag:"Novo" },
  { id:"m3", name:"Jaqueta Masculina Urban", category:"roupa", price:199.9, tag:"Destaque" },
  { id:"m4", name:"Calça Jogger Masculina", category:"roupa", price:149.9, tag:"Conforto" },
];

const STORAGE_KEY = "evolution_cart_v1";
const cart = loadCart();

function loadCart(){
  try { return JSON.parse(localStorage.getItem(STORAGE_KEY)) ?? []; }
  catch { return []; }
}
function saveCart(){
  localStorage.setItem(STORAGE_KEY, JSON.stringify(cart));
  updateBadge();
}
function updateBadge(){
  const totalQty = cart.reduce((acc, it) => acc + it.qty, 0);
  cartCountEl.textContent = String(totalQty);
}
updateBadge();

function addToCart(product){
  const found = cart.find(i => i.id === product.id);
  if(found) found.qty += 1;
  else cart.push({ id: product.id, name: product.name, price: product.price, qty: 1 });
  saveCart();
  renderCart();
  openDrawer();
}

function changeQty(id, delta){
  const item = cart.find(i => i.id === id);
  if(!item) return;
  item.qty += delta;
  if(item.qty <= 0){
    const idx = cart.findIndex(i => i.id === id);
    cart.splice(idx, 1);
  }
  saveCart();
  renderCart();
}

clearCartBtn.addEventListener("click", () => {
  cart.length = 0;
  saveCart();
  renderCart();
});

checkoutWhats.addEventListener("click", () => {
  if(cart.length === 0){
    alert("Seu carrinho está vazio 🙂");
    return;
  }

  const lines = cart.map(i => `• ${i.name} (x${i.qty}) — R$ ${toBRL(i.price * i.qty)}`);
  const total = cart.reduce((a,i)=>a+i.price*i.qty,0);

  const msg =
`Olá! Quero finalizar um pedido na Evolution Store 🛍️

${lines.join("\n")}

Total: R$ ${toBRL(total)}

Meu nome: 
Endereço/Retirada: 
Forma de pagamento: (Pix/Cartão)
`;

  // coloque o número real aqui, ex: 5511999999999
  const phone = "55SEUNUMEROAQUI";
  const url = `https://wa.me/${phone}?text=${encodeURIComponent(msg)}`;
  window.open(url, "_blank");
});

function toBRL(v){
  return v.toFixed(2).replace(".", ",");
}

function cardTemplate(p){
  return `
  <article class="card">
    <div class="card__img" aria-hidden="true"></div>
    <div class="card__body">
      <h3 class="card__title">${p.name}</h3>
      <div class="card__meta">
        <span class="price">R$ ${toBRL(p.price)}</span>
        <span class="tag">${p.tag}</span>
      </div>
      <button class="btn btn--primary card__btn" data-add="${p.id}">
        Adicionar
      </button>
    </div>
  </article>`;
}

function applySearch(list){
  const q = (searchInput.value || "").trim().toLowerCase();
  if(!q) return list;
  return list.filter(p => p.name.toLowerCase().includes(q));
}

function applyCategory(list){
  const cat = filterCategory.value;
  if(cat === "all") return list;
  return list.filter(p => p.category === cat);
}

function applySort(list){
  const mode = sortBy.value;
  const copy = [...list];
  if(mode === "price_asc") copy.sort((a,b)=>a.price-b.price);
  if(mode === "price_desc") copy.sort((a,b)=>b.price-a.price);
  if(mode === "newest") copy.reverse();
  return copy;
}

function render(){
  let list = applySearch(shoes);
  list = applyCategory(list);
  list = applySort(list);

  productGrid.innerHTML = list.map(cardTemplate).join("");

  mensGrid.innerHTML = applySearch(mens).map(cardTemplate).join("");

  document.querySelectorAll("[data-add]").forEach(btn=>{
    btn.addEventListener("click", (e)=>{
      const id = e.currentTarget.getAttribute("data-add");
      const product = [...shoes, ...mens].find(p => p.id === id);
      addToCart(product);
    });
  });
}

function renderCart(){
  if(cart.length === 0){
    cartItemsEl.innerHTML = `<p style="color:#5b6473">Seu carrinho está vazio.</p>`;
    cartTotalEl.textContent = "R$ 0,00";
    return;
  }

  cartItemsEl.innerHTML = cart.map(i => `
    <div class="cartItem">
      <div class="cartItem__info">
        <div class="cartItem__name">${i.name}</div>
        <div class="cartItem__price">R$ ${toBRL(i.price)}</div>
      </div>
      <div class="cartItem__qty">
        <button class="qtybtn" data-qty="${i.id}" data-d="-1">−</button>
        <strong>${i.qty}</strong>
        <button class="qtybtn" data-qty="${i.id}" data-d="1">+</button>
      </div>
    </div>
  `).join("");

  const total = cart.reduce((a, it) => a + it.price * it.qty, 0);
  cartTotalEl.textContent = `R$ ${toBRL(total)}`;

  document.querySelectorAll("[data-qty]").forEach(btn=>{
    btn.addEventListener("click", (e)=>{
      const id = e.currentTarget.getAttribute("data-qty");
      const d = Number(e.currentTarget.getAttribute("data-d"));
      changeQty(id, d);
    });
  });
}

searchInput.addEventListener("input", render);
filterCategory.addEventListener("change", render);
sortBy.addEventListener("change", render);

render();
