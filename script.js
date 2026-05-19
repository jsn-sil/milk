const STORAGE_KEY = "shakepedido_state_v1";
const SIZES = ["300", "500", "700"];
const STATUS_LIST = ["Recebido", "Em preparo", "Pronto", "Entregue", "Cancelado"];
const STATUS_CLASS = {
  Recebido: "received",
  "Em preparo": "preparing",
  Pronto: "ready",
  Entregue: "delivered",
  Cancelado: "canceled"
};
const NEXT_STATUS = {
  Recebido: "Em preparo",
  "Em preparo": "Pronto",
  Pronto: "Entregue"
};

const currency = new Intl.NumberFormat("pt-BR", {
  style: "currency",
  currency: "BRL"
});

const numberFormat = new Intl.NumberFormat("pt-BR", {
  maximumFractionDigits: 2
});

const DEFAULT_PALETTE = {
  primary: "#b8325a",
  dark: "#912341",
  accent: "#2f8f72",
  background: "#f4f6f2"
};

function createDefaultLayout() {
  return {
    isOpen: true,
    closedMessage: "Estamos fechados no momento. Volte mais tarde para fazer seu pedido.",
    palette: { ...DEFAULT_PALETTE },
    images: {
      logo: "",
      hero: ""
    }
  };
}

const VIEW_ROUTES = {
  client: "cliente",
  tracking: "acompanhar",
  kitchen: "cozinha",
  admin: "admin",
  reports: "relatorios",
  config: "configuracao"
};
const ROUTE_TO_VIEW = Object.keys(VIEW_ROUTES).reduce((routes, viewName) => {
  routes[VIEW_ROUTES[viewName]] = viewName;
  return routes;
}, {});
const PUBLIC_CLIENT_VIEWS = new Set(["client", "tracking"]);
const INTERNAL_PANEL_VIEWS = new Set(["kitchen", "admin", "config"]);

const dom = {
  brandMark: document.getElementById("brandMark"),
  navButtons: document.querySelectorAll(".nav-button"),
  views: document.querySelectorAll(".view"),
  heroProductMedia: document.getElementById("heroProductMedia"),
  heroAction: document.querySelector(".hero-action"),
  openTracking: document.getElementById("openTracking"),
  storeStatusBanner: document.getElementById("storeStatusBanner"),
  productGrid: document.getElementById("productGrid"),
  productCount: document.getElementById("productCount"),
  selectedShakePreview: document.getElementById("selectedShakePreview"),
  productSelect: document.getElementById("productSelect"),
  sizeOptions: document.getElementById("sizeOptions"),
  addonList: document.getElementById("addonList"),
  builderForm: document.getElementById("builderForm"),
  itemNote: document.getElementById("itemNote"),
  itemQty: document.getElementById("itemQty"),
  decreaseQty: document.getElementById("decreaseQty"),
  increaseQty: document.getElementById("increaseQty"),
  itemTotal: document.getElementById("itemTotal"),
  addToCart: document.getElementById("addToCart"),
  cartList: document.getElementById("cartList"),
  emptyCart: document.getElementById("emptyCart"),
  clearCart: document.getElementById("clearCart"),
  paymentMethod: document.getElementById("paymentMethod"),
  fulfillmentType: document.getElementById("fulfillmentType"),
  deliveryFields: document.getElementById("deliveryFields"),
  customerName: document.getElementById("customerName"),
  customerPhone: document.getElementById("customerPhone"),
  deliveryAddress: document.getElementById("deliveryAddress"),
  deliveryNumber: document.getElementById("deliveryNumber"),
  deliveryReference: document.getElementById("deliveryReference"),
  cartTotal: document.getElementById("cartTotal"),
  finishOrder: document.getElementById("finishOrder"),
  trackNumber: document.getElementById("trackNumber"),
  trackOrder: document.getElementById("trackOrder"),
  trackingResult: document.getElementById("trackingResult"),
  kitchenSummary: document.getElementById("kitchenSummary"),
  kitchenBoard: document.getElementById("kitchenBoard"),
  adminMetrics: document.getElementById("adminMetrics"),
  adminTabs: document.querySelectorAll(".admin-tab"),
  adminPanels: document.querySelectorAll(".admin-panel"),
  resetDemo: document.getElementById("resetDemo"),
  orderStatusFilter: document.getElementById("orderStatusFilter"),
  adminOrdersTable: document.getElementById("adminOrdersTable"),
  productForm: document.getElementById("productForm"),
  productsTable: document.getElementById("productsTable"),
  ingredientForm: document.getElementById("ingredientForm"),
  ingredientFormTitle: document.getElementById("ingredientFormTitle"),
  ingredientSubmit: document.getElementById("ingredientSubmit"),
  cancelIngredientEdit: document.getElementById("cancelIngredientEdit"),
  ingredientsTable: document.getElementById("ingredientsTable"),
  recipeProductSelect: document.getElementById("recipeProductSelect"),
  recipeSizeSelect: document.getElementById("recipeSizeSelect"),
  recipeSummary: document.getElementById("recipeSummary"),
  recipeTable: document.getElementById("recipeTable"),
  recipeItemForm: document.getElementById("recipeItemForm"),
  recipeIngredientSelect: document.getElementById("recipeIngredientSelect"),
  recipeIngredientQty: document.getElementById("recipeIngredientQty"),
  lowStockCount: document.getElementById("lowStockCount"),
  stockGrid: document.getElementById("stockGrid"),
  cmvTable: document.getElementById("cmvTable"),
  reportMetrics: document.getElementById("reportMetrics"),
  salesBars: document.getElementById("salesBars"),
  salesTable: document.getElementById("salesTable"),
  storeStatusPill: document.getElementById("storeStatusPill"),
  storeOpenToggle: document.getElementById("storeOpenToggle"),
  storeOpenLabel: document.getElementById("storeOpenLabel"),
  storeOpenHelper: document.getElementById("storeOpenHelper"),
  closedMessage: document.getElementById("closedMessage"),
  saveConfig: document.getElementById("saveConfig"),
  paletteForm: document.getElementById("paletteForm"),
  palettePrimary: document.getElementById("palettePrimary"),
  paletteDark: document.getElementById("paletteDark"),
  paletteAccent: document.getElementById("paletteAccent"),
  paletteBg: document.getElementById("paletteBg"),
  resetPalette: document.getElementById("resetPalette"),
  clientPublicLink: document.getElementById("clientPublicLink"),
  adminAccessLink: document.getElementById("adminAccessLink"),
  newProductShortcut: document.getElementById("newProductShortcut"),
  newIngredientShortcut: document.getElementById("newIngredientShortcut"),
  logoImageInput: document.getElementById("logoImageInput"),
  heroImageInput: document.getElementById("heroImageInput"),
  logoImagePreview: document.getElementById("logoImagePreview"),
  heroImagePreview: document.getElementById("heroImagePreview"),
  productImageSettings: document.getElementById("productImageSettings"),
  toast: document.getElementById("toast")
};

let state = loadState();
let activeView = getInitialView();
let activeAdminTab = "orders";
let selectedProductId = getActiveProducts()[0]?.id || "";
let selectedSize = "500";
let selectedAddonIds = new Set();
let selectedRecipeProductId = state.products[0]?.id || "";
let editingIngredientId = "";
let cart = [];
let toastTimer = null;

const productLooks = {
  morango: {
    color: "#d93f6f",
    colorDark: "#a71f49",
    colorSoft: "#ffe6ee",
    accent: "#f7b0c6",
    tag: "Mais pedido"
  },
  chocolate: {
    color: "#74412f",
    colorDark: "#422317",
    colorSoft: "#f4e7df",
    accent: "#d7a37d",
    tag: "Cremoso"
  },
  oreo: {
    color: "#2f3540",
    colorDark: "#11151c",
    colorSoft: "#edf0f5",
    accent: "#aeb7c4",
    tag: "Crocante"
  },
  pacoca: {
    color: "#c98629",
    colorDark: "#875117",
    colorSoft: "#fff0d5",
    accent: "#f5c16f",
    tag: "Brasileiro"
  }
};

function mixHexColors(color, target = "#ffffff", weight = 0.88) {
  const source = validHexColor(color, DEFAULT_PALETTE.primary).slice(1);
  const destination = validHexColor(target, "#ffffff").slice(1);
  const channels = [0, 2, 4].map((index) => {
    const from = parseInt(source.slice(index, index + 2), 16);
    const to = parseInt(destination.slice(index, index + 2), 16);
    return Math.round(from * (1 - weight) + to * weight).toString(16).padStart(2, "0");
  });

  return `#${channels.join("")}`;
}

function productLook(product) {
  const themes = [
    { color: "#2f8f72", colorDark: "#17634d", colorSoft: "#e7f7ef", accent: "#9de0c1", tag: "Novo" },
    { color: "#3267a8", colorDark: "#1c416f", colorSoft: "#e8f1ff", accent: "#9abdea", tag: "Especial" },
    { color: "#b8325a", colorDark: "#7f1e3a", colorSoft: "#ffe8ef", accent: "#f2a7be", tag: "Favorito" }
  ];
  const index = Math.abs((product?.name || "").length + (product?.category || "").length) % themes.length;
  const base = productLooks[product?.id] || themes[index];
  const palette = getLayout().palette;
  const primary = validHexColor(palette.primary, DEFAULT_PALETTE.primary);
  const dark = validHexColor(palette.dark, DEFAULT_PALETTE.dark);
  const accent = validHexColor(palette.accent, DEFAULT_PALETTE.accent);

  return {
    ...base,
    color: primary,
    colorDark: dark,
    colorSoft: mixHexColors(primary),
    accent
  };
}

function createDefaultState() {
  return {
    lastOrderNumber: 23,
    activeOrderId: "",
    layout: createDefaultLayout(),
    ingredients: [
      { id: "sorvete", name: "Sorvete base", unit: "g", stock: 18000, minStock: 3000, costPerUnit: 0.014 },
      { id: "leite", name: "Leite", unit: "ml", stock: 12000, minStock: 2000, costPerUnit: 0.00534 },
      { id: "calda_morango", name: "Calda de morango", unit: "ml", stock: 4200, minStock: 700, costPerUnit: 0.0234 },
      { id: "calda_chocolate", name: "Calda de chocolate", unit: "ml", stock: 3800, minStock: 700, costPerUnit: 0.026 },
      { id: "oreo", name: "Biscoito Oreo", unit: "g", stock: 2400, minStock: 500, costPerUnit: 0.046 },
      { id: "pacoca", name: "Pacoca", unit: "g", stock: 2200, minStock: 500, costPerUnit: 0.036 },
      { id: "copo_tampa", name: "Copo + tampa", unit: "un", stock: 260, minStock: 60, costPerUnit: 1.2 },
      { id: "canudo", name: "Canudo", unit: "un", stock: 260, minStock: 60, costPerUnit: 0.2 },
      { id: "nutella", name: "Nutella", unit: "g", stock: 1600, minStock: 350, costPerUnit: 0.075 },
      { id: "chantilly", name: "Chantilly", unit: "g", stock: 2000, minStock: 400, costPerUnit: 0.032 },
      { id: "ovomaltine", name: "Ovomaltine", unit: "g", stock: 1800, minStock: 350, costPerUnit: 0.052 },
      { id: "calda_extra", name: "Calda extra", unit: "ml", stock: 2600, minStock: 500, costPerUnit: 0.024 }
    ],
    products: [
      {
        id: "morango",
        name: "Milkshake de Morango",
        category: "Classicos",
        description: "Sorvete cremoso, leite gelado e calda de morango.",
        active: true,
        prices: { 300: 14, 500: 18, 700: 24 },
        recipe: [
          { ingredientId: "sorvete", quantities: { 300: 150, 500: 250, 700: 350 } },
          { ingredientId: "leite", quantities: { 300: 90, 500: 150, 700: 210 } },
          { ingredientId: "calda_morango", quantities: { 300: 20, 500: 30, 700: 45 } },
          { ingredientId: "copo_tampa", quantities: { 300: 1, 500: 1, 700: 1 } },
          { ingredientId: "canudo", quantities: { 300: 1, 500: 1, 700: 1 } }
        ]
      },
      {
        id: "chocolate",
        name: "Milkshake de Chocolate",
        category: "Classicos",
        description: "Chocolate intenso com textura densa e final aveludado.",
        active: true,
        prices: { 300: 15, 500: 19, 700: 25 },
        recipe: [
          { ingredientId: "sorvete", quantities: { 300: 150, 500: 250, 700: 350 } },
          { ingredientId: "leite", quantities: { 300: 90, 500: 150, 700: 210 } },
          { ingredientId: "calda_chocolate", quantities: { 300: 24, 500: 36, 700: 50 } },
          { ingredientId: "copo_tampa", quantities: { 300: 1, 500: 1, 700: 1 } },
          { ingredientId: "canudo", quantities: { 300: 1, 500: 1, 700: 1 } }
        ]
      },
      {
        id: "oreo",
        name: "Milkshake de Oreo",
        category: "Especiais",
        description: "Base cremosa com pedacos de biscoito e cobertura suave.",
        active: true,
        prices: { 300: 17, 500: 22, 700: 28 },
        recipe: [
          { ingredientId: "sorvete", quantities: { 300: 150, 500: 250, 700: 350 } },
          { ingredientId: "leite", quantities: { 300: 90, 500: 150, 700: 210 } },
          { ingredientId: "oreo", quantities: { 300: 24, 500: 38, 700: 56 } },
          { ingredientId: "calda_chocolate", quantities: { 300: 12, 500: 20, 700: 30 } },
          { ingredientId: "copo_tampa", quantities: { 300: 1, 500: 1, 700: 1 } },
          { ingredientId: "canudo", quantities: { 300: 1, 500: 1, 700: 1 } }
        ]
      },
      {
        id: "pacoca",
        name: "Milkshake de Pacoca",
        category: "Brasileiros",
        description: "Sabor de amendoim, leite gelado e toque crocante.",
        active: true,
        prices: { 300: 16, 500: 21, 700: 27 },
        recipe: [
          { ingredientId: "sorvete", quantities: { 300: 150, 500: 250, 700: 350 } },
          { ingredientId: "leite", quantities: { 300: 90, 500: 150, 700: 210 } },
          { ingredientId: "pacoca", quantities: { 300: 28, 500: 45, 700: 64 } },
          { ingredientId: "copo_tampa", quantities: { 300: 1, 500: 1, 700: 1 } },
          { ingredientId: "canudo", quantities: { 300: 1, 500: 1, 700: 1 } }
        ]
      }
    ],
    addons: [
      { id: "nutella", name: "Nutella", price: 4.5, recipe: [{ ingredientId: "nutella", quantity: 35 }] },
      { id: "chantilly", name: "Chantilly", price: 2, recipe: [{ ingredientId: "chantilly", quantity: 25 }] },
      { id: "ovomaltine", name: "Ovomaltine", price: 3, recipe: [{ ingredientId: "ovomaltine", quantity: 25 }] },
      { id: "calda_extra", name: "Calda", price: 2.5, recipe: [{ ingredientId: "calda_extra", quantity: 30 }] },
      { id: "sorvete_extra", name: "Sorvete extra", price: 5, recipe: [{ ingredientId: "sorvete", quantity: 80 }] }
    ],
    orders: []
  };
}

function loadState() {
  const fallback = createDefaultState();
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (!saved) {
      return fallback;
    }

    const parsed = JSON.parse(saved);
    const parsedLayout = parsed.layout || {};
    return {
      ...fallback,
      ...parsed,
      layout: {
        ...fallback.layout,
        ...parsedLayout,
        isOpen: parsedLayout.isOpen ?? fallback.layout.isOpen,
        palette: {
          ...fallback.layout.palette,
          ...(parsedLayout.palette || {})
        },
        images: {
          ...fallback.layout.images,
          ...(parsedLayout.images || {})
        }
      },
      ingredients: parsed.ingredients || fallback.ingredients,
      products: parsed.products || fallback.products,
      addons: parsed.addons || fallback.addons,
      orders: parsed.orders || []
    };
  } catch (error) {
    console.warn("Nao foi possivel carregar os dados salvos.", error);
    return fallback;
  }
}

function saveState() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    return true;
  } catch (error) {
    console.warn("Nao foi possivel salvar os dados.", error);
    showToast("Nao foi possivel salvar. Tente uma imagem menor.");
    return false;
  }
}

function parseDecimal(value) {
  if (typeof value === "string") {
    return Number(value.replace(",", ".")) || 0;
  }

  return Number(value) || 0;
}

function money(value) {
  return currency.format(Number(value) || 0);
}

function formatNumber(value) {
  return numberFormat.format(Number(value) || 0);
}

function percent(value) {
  return `${formatNumber(value)}%`;
}

function escapeAttribute(value) {
  return String(value || "")
    .replace(/&/g, "&amp;")
    .replace(/"/g, "&quot;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}

function getLayout() {
  state.layout = {
    ...createDefaultLayout(),
    ...(state.layout || {}),
    palette: {
      ...DEFAULT_PALETTE,
      ...(state.layout?.palette || {})
    },
    images: {
      logo: "",
      hero: "",
      ...(state.layout?.images || {})
    }
  };

  return state.layout;
}

function validHexColor(value, fallback) {
  return /^#[0-9a-f]{6}$/i.test(value || "") ? value : fallback;
}

function isStoreOpen() {
  return getLayout().isOpen !== false;
}

function closedMessage() {
  return getLayout().closedMessage || "Estamos fechados no momento. Volte mais tarde para fazer seu pedido.";
}

function isDeliverySelected() {
  return dom.fulfillmentType.value === "Entrega";
}

function deliveryAddressLine(delivery) {
  if (!delivery || delivery.type !== "Entrega") {
    return "Retirada no balcao";
  }

  const number = delivery.number ? `, ${delivery.number}` : "";
  const reference = delivery.reference ? ` | Ref: ${delivery.reference}` : "";
  const phone = delivery.phone ? ` | Tel: ${delivery.phone}` : "";
  const name = delivery.name ? `${delivery.name} | ` : "";
  return `${name}${delivery.address}${number}${reference}${phone}`;
}

function imageMarkup(src, alt, className = "") {
  if (!src) {
    return "";
  }

  return `<img class="${className}" src="${escapeAttribute(src)}" alt="${escapeAttribute(alt)}">`;
}

function uid(prefix) {
  const random = globalThis.crypto?.randomUUID ? globalThis.crypto.randomUUID().slice(0, 8) : String(Date.now()).slice(-8);
  return `${prefix}_${random}`;
}

function slugify(value) {
  return value
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "_")
    .replace(/^_|_$/g, "") || uid("item");
}

function getIngredient(id) {
  return state.ingredients.find((ingredient) => ingredient.id === id);
}

function getProduct(id) {
  return state.products.find((product) => product.id === id);
}

function getAddon(id) {
  return state.addons.find((addon) => addon.id === id);
}

function getActiveProducts() {
  return state.products.filter((product) => product.active !== false);
}

function getQuantityForSize(entry, size) {
  if (entry.quantities) {
    return Number(entry.quantities[size]) || 0;
  }

  return Number(entry.quantity) || 0;
}

function recipeCost(product, size) {
  if (!product) {
    return 0;
  }

  return product.recipe.reduce((total, entry) => {
    const ingredient = getIngredient(entry.ingredientId);
    if (!ingredient) {
      return total;
    }

    return total + getQuantityForSize(entry, size) * ingredient.costPerUnit;
  }, 0);
}

function addonCost(addon) {
  if (!addon) {
    return 0;
  }

  return addon.recipe.reduce((total, entry) => {
    const ingredient = getIngredient(entry.ingredientId);
    if (!ingredient) {
      return total;
    }

    return total + Number(entry.quantity || 0) * ingredient.costPerUnit;
  }, 0);
}

function itemUnitPrice(item) {
  const product = getProduct(item.productId);
  const basePrice = Number(product?.prices?.[item.size]) || 0;
  const addonsTotal = item.addonIds.reduce((total, addonId) => {
    const addon = getAddon(addonId);
    return total + (Number(addon?.price) || 0);
  }, 0);

  return basePrice + addonsTotal;
}

function itemUnitCost(item) {
  const product = getProduct(item.productId);
  const baseCost = recipeCost(product, item.size);
  const addonsTotal = item.addonIds.reduce((total, addonId) => total + addonCost(getAddon(addonId)), 0);
  return baseCost + addonsTotal;
}

function calculateItem(item) {
  const unitPrice = itemUnitPrice(item);
  const unitCost = itemUnitCost(item);
  const qty = Number(item.qty) || 1;

  return {
    unitPrice,
    unitCost,
    total: unitPrice * qty,
    cost: unitCost * qty,
    grossProfit: unitPrice * qty - unitCost * qty
  };
}

function cartTotals() {
  const totals = cart.reduce((result, item) => {
    const calculated = calculateItem(item);
    result.subtotal += calculated.total;
    result.cost += calculated.cost;
    return result;
  }, { subtotal: 0, deliveryFee: 0, total: 0, cost: 0 });

  totals.total = totals.subtotal;
  return totals;
}

function orderDeliveryFee(order) {
  return Number(order.deliveryFee || order.delivery?.fee) || 0;
}

function orderSubtotal(order) {
  if (Number.isFinite(Number(order.subtotal))) {
    return Number(order.subtotal) || 0;
  }

  return Math.max(0, (Number(order.total) || 0) - orderDeliveryFee(order));
}

function orderDeliveryLabel(order) {
  if (order.delivery?.type === "Entrega") {
    return "Entrega";
  }

  return "Retirada";
}

function getDeliveryFromForm() {
  const type = dom.fulfillmentType.value;
  if (type !== "Entrega") {
    return { type: "Retirada", fee: 0 };
  }

  return {
    type,
    name: dom.customerName.value.trim(),
    phone: dom.customerPhone.value.trim(),
    address: dom.deliveryAddress.value.trim(),
    number: dom.deliveryNumber.value.trim(),
    reference: dom.deliveryReference.value.trim(),
    fee: 0
  };
}

function validateDeliveryForm() {
  if (!isDeliverySelected()) {
    return true;
  }

  const delivery = getDeliveryFromForm();
  if (!delivery.name || !delivery.phone || !delivery.address || !delivery.number || !delivery.reference) {
    showToast("Preencha nome, telefone, endereco, numero e ponto de referencia.");
    return false;
  }

  return true;
}

function clearDeliveryForm() {
  dom.fulfillmentType.value = "Retirada";
  [
    dom.customerName,
    dom.customerPhone,
    dom.deliveryAddress,
    dom.deliveryNumber,
    dom.deliveryReference
  ].forEach((input) => {
    input.value = "";
  });
  renderDeliveryFields();
}

function orderTotals(order) {
  const total = Number(order.total) || 0;
  const cost = Number(order.cost) || 0;
  return {
    total,
    cost,
    profit: total - cost,
    cmv: total > 0 ? (cost / total) * 100 : 0
  };
}

function addUsage(usage, ingredientId, quantity) {
  usage[ingredientId] = (usage[ingredientId] || 0) + quantity;
}

function usageForItems(items) {
  const usage = {};

  items.forEach((item) => {
    const product = getProduct(item.productId);
    const qty = Number(item.qty) || 1;

    product?.recipe.forEach((entry) => {
      addUsage(usage, entry.ingredientId, getQuantityForSize(entry, item.size) * qty);
    });

    item.addonIds.forEach((addonId) => {
      getAddon(addonId)?.recipe.forEach((entry) => {
        addUsage(usage, entry.ingredientId, Number(entry.quantity || 0) * qty);
      });
    });
  });

  return usage;
}

function stockProblems(items) {
  return stockProblemsForUsage(usageForItems(items));
}

function stockProblemsForUsage(usage) {
  return Object.entries(usage)
    .map(([ingredientId, quantity]) => {
      const ingredient = getIngredient(ingredientId);
      return { ingredient, quantity };
    })
    .filter(({ ingredient, quantity }) => !ingredient || Number(ingredient.stock) < quantity);
}

function moveStockUsage(usage, direction) {
  Object.entries(usage).forEach(([ingredientId, quantity]) => {
    const ingredient = getIngredient(ingredientId);
    if (!ingredient) {
      return;
    }

    ingredient.stock = Math.max(0, Number(ingredient.stock) + quantity * direction);
  });
}

function moveStock(items, direction) {
  moveStockUsage(usageForItems(items), direction);
}

function getStatusPill(status) {
  return `<span class="status-pill ${STATUS_CLASS[status] || ""}">${status}</span>`;
}

function showToast(message) {
  dom.toast.textContent = message;
  dom.toast.classList.add("visible");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    dom.toast.classList.remove("visible");
  }, 2600);
}

function viewFromHash() {
  const route = decodeURIComponent(window.location.hash.replace(/^#/, ""));
  return ROUTE_TO_VIEW[route] || "";
}

function isPublicClientMode() {
  return portalMode() === "client";
}

function isInternalPanelMode() {
  return portalMode() === "internal";
}

function portalMode() {
  const params = new URLSearchParams(window.location.search);
  const pathname = window.location.pathname.replace(/\/$/, "").toLowerCase();

  if (params.has("cliente") || params.get("portal") === "cliente" || params.get("public") === "client" || pathname.endsWith("/cliente") || pathname.endsWith("/cliente.html")) {
    return "client";
  }

  if (params.has("painel") || params.get("portal") === "painel" || pathname.endsWith("/painel") || pathname.endsWith("/painel.html")) {
    return "internal";
  }

  return "";
}

function normalizeView(viewName) {
  const nextView = VIEW_ROUTES[viewName] ? viewName : "client";
  if (isPublicClientMode() && !PUBLIC_CLIENT_VIEWS.has(nextView)) {
    return "client";
  }

  if (isInternalPanelMode() && !INTERNAL_PANEL_VIEWS.has(nextView)) {
    return "kitchen";
  }

  return nextView;
}

function getInitialView() {
  return normalizeView(viewFromHash() || (isInternalPanelMode() ? "kitchen" : "client"));
}

function pageBaseUrl() {
  return window.location.href.split(/[?#]/)[0];
}

function pageDirectoryUrl() {
  const base = pageBaseUrl();
  return base.slice(0, base.lastIndexOf("/") + 1);
}

function portalUrl(portalName) {
  const suffix = window.location.protocol === "file:" ? `${portalName}.html` : portalName;
  return `${pageDirectoryUrl()}${suffix}`;
}

function updateRoute(viewName) {
  const route = VIEW_ROUTES[viewName];
  if (!route) {
    return;
  }

  const baseWithQuery = window.location.href.split("#")[0];
  window.history.replaceState(null, "", `${baseWithQuery}#${route}`);
}

function applyPortalMode() {
  document.body.classList.toggle("public-client-mode", isPublicClientMode());
  document.body.classList.toggle("internal-panel-mode", isInternalPanelMode());
}

function switchView(viewName, updateUrl = true) {
  activeView = normalizeView(viewName);
  dom.navButtons.forEach((button) => {
    button.classList.toggle("active", button.dataset.view === activeView);
  });

  dom.views.forEach((view) => {
    view.classList.toggle("active", view.id === `view-${activeView}`);
  });

  if (updateUrl) {
    updateRoute(activeView);
  }
}

function switchAdminTab(tabName) {
  activeAdminTab = tabName;
  dom.adminTabs.forEach((button) => {
    button.classList.toggle("active", button.dataset.adminTab === tabName);
  });

  dom.adminPanels.forEach((panel) => {
    panel.classList.toggle("active", panel.id === `admin-${tabName}`);
  });
}

function defaultHeroProductMarkup() {
  return `
    <div class="hero-cup">
      <span class="hero-straw"></span>
      <span class="hero-cream"></span>
      <span class="hero-drip"></span>
      <strong>500ml</strong>
    </div>
    <div class="hero-badges">
      <span>Nutella</span>
      <span>Ovomaltine</span>
      <span>Chantilly</span>
    </div>
  `;
}

function renderHeroProductMedia() {
  const heroImage = getLayout().images.hero;
  dom.heroProductMedia.classList.toggle("has-photo", Boolean(heroImage));
  dom.heroProductMedia.innerHTML = heroImage
    ? `${imageMarkup(heroImage, "Foto em destaque", "hero-photo")}<div class="hero-badges"><span>Destaque</span><span>Cardapio</span></div>`
    : defaultHeroProductMarkup();
}

function applyPalette() {
  const palette = getLayout().palette;
  const root = document.documentElement;
  root.style.setProperty("--berry", validHexColor(palette.primary, DEFAULT_PALETTE.primary));
  root.style.setProperty("--berry-dark", validHexColor(palette.dark, DEFAULT_PALETTE.dark));
  root.style.setProperty("--mint", validHexColor(palette.accent, DEFAULT_PALETTE.accent));
  root.style.setProperty("--bg", validHexColor(palette.background, DEFAULT_PALETTE.background));
}

function renderBrandImage() {
  const logo = getLayout().images.logo;
  dom.brandMark.innerHTML = logo ? imageMarkup(logo, "Logo da loja", "") : "SP";
}

function renderStoreStatus() {
  const open = isStoreOpen();
  document.body.classList.toggle("store-closed", !open);

  dom.storeStatusBanner.hidden = open;
  dom.storeStatusBanner.textContent = open ? "" : closedMessage();

  dom.storeStatusPill.textContent = open ? "Aberto" : "Fechado";
  dom.storeStatusPill.classList.toggle("closed", !open);

  dom.storeOpenToggle.checked = open;
  dom.storeOpenLabel.textContent = open ? "Aberto para pedidos" : "Fechado para pedidos";
  dom.storeOpenHelper.textContent = open ? "Clientes podem montar e finalizar pedidos." : "O cliente ainda ve o cardapio, mas nao finaliza pedido.";

  dom.heroAction.textContent = open ? "Pedir agora" : "Ver cardapio";
  dom.heroAction.classList.toggle("is-closed", !open);
  dom.addToCart.disabled = !open;
  dom.addToCart.textContent = open ? "Adicionar ao carrinho" : "Loja fechada";
  dom.finishOrder.disabled = !open;
  dom.finishOrder.textContent = open ? "Finalizar pedido" : "Loja fechada";
}

function renderConfigControls() {
  const layout = getLayout();
  const palette = layout.palette;

  if (document.activeElement !== dom.closedMessage) {
    dom.closedMessage.value = layout.closedMessage;
  }

  dom.palettePrimary.value = validHexColor(palette.primary, DEFAULT_PALETTE.primary);
  dom.paletteDark.value = validHexColor(palette.dark, DEFAULT_PALETTE.dark);
  dom.paletteAccent.value = validHexColor(palette.accent, DEFAULT_PALETTE.accent);
  dom.paletteBg.value = validHexColor(palette.background, DEFAULT_PALETTE.background);

  renderImagePreviews();
  renderProductImageSettings();
  renderAccessLinks();
}

function renderAccessLinks() {
  dom.clientPublicLink.value = portalUrl("cliente");
  dom.adminAccessLink.value = portalUrl("painel");
}

function renderDeliveryFields() {
  const deliverySelected = isDeliverySelected();

  dom.deliveryFields.hidden = !deliverySelected;
}

function renderImagePreviews() {
  const images = getLayout().images;
  dom.logoImagePreview.innerHTML = images.logo ? imageMarkup(images.logo, "Logo", "") : "SP";
  dom.logoImagePreview.classList.toggle("has-image", Boolean(images.logo));
  dom.heroImagePreview.innerHTML = images.hero ? imageMarkup(images.hero, "Destaque principal", "") : "";
  dom.heroImagePreview.classList.toggle("has-image", Boolean(images.hero));
}

function renderProductImageSettings() {
  dom.productImageSettings.innerHTML = state.products.map((product) => `
    <article class="product-image-card">
      <div class="product-image-thumb ${product.image ? "has-image" : ""}">
        ${product.image ? imageMarkup(product.image, product.name, "") : "<span>Sem foto</span>"}
      </div>
      <div>
        <strong>${product.name}</strong>
        <small>${product.category} | 900 x 560 px</small>
      </div>
      <label class="file-action">
        <input type="file" accept="image/*" data-product-image="${product.id}">
        Escolher foto
      </label>
      <button class="text-button" type="button" data-remove-product-image="${product.id}">Remover</button>
    </article>
  `).join("");
}

function renderLayoutSettings() {
  applyPortalMode();
  applyPalette();
  renderBrandImage();
  renderHeroProductMedia();
  renderStoreStatus();
  renderConfigControls();
  renderDeliveryFields();
}

function renderProductVisual(product, look) {
  if (product.image) {
    return `
      <div class="product-visual has-photo">
        ${imageMarkup(product.image, product.name, "product-photo")}
        <span class="product-tag">${look.tag}</span>
      </div>
    `;
  }

  return `
    <div class="product-visual" aria-hidden="true">
      <span class="product-tag">${look.tag}</span>
      <div class="mini-cup">
        <span class="mini-straw"></span>
        <span class="mini-cream"></span>
        <span class="mini-drip"></span>
      </div>
    </div>
  `;
}

function renderProductCatalog() {
  const activeProducts = getActiveProducts();
  dom.productGrid.innerHTML = "";
  dom.productCount.textContent = `${activeProducts.length} itens`;

  activeProducts.forEach((product) => {
    const look = productLook(product);
    const basePrice = Math.min(...SIZES.map((size) => Number(product.prices[size]) || 0));
    const card = document.createElement("article");
    card.className = `product-card${product.id === selectedProductId ? " selected" : ""}`;
    card.style.setProperty("--shake-color", look.color);
    card.style.setProperty("--shake-dark", look.colorDark);
    card.style.setProperty("--shake-soft", look.colorSoft);
    card.style.setProperty("--shake-accent", look.accent);
    card.innerHTML = `
      ${renderProductVisual(product, look)}
      <div class="product-card-head">
        <div>
          <span class="product-chip">${product.category}</span>
          <h3>${product.name}</h3>
        </div>
        <strong class="product-from">${money(basePrice)}</strong>
      </div>
      <p>${product.description || "Produto cadastrado no cardapio."}</p>
      <div class="price-row">
        ${SIZES.map((size) => `
          <span>${size}ml <strong>${money(product.prices[size])}</strong></span>
        `).join("")}
      </div>
      <button class="choose-product" type="button" data-product-id="${product.id}">
        ${product.id === selectedProductId ? "Selecionado" : "Montar esse"}
      </button>
    `;
    dom.productGrid.appendChild(card);
  });
}

function renderBuilder() {
  const activeProducts = getActiveProducts();
  if (!activeProducts.length) {
    selectedProductId = "";
    return;
  }

  if (!getProduct(selectedProductId)?.active) {
    selectedProductId = activeProducts[0].id;
  }

  dom.productSelect.innerHTML = activeProducts.map((product) => `
    <option value="${product.id}" ${product.id === selectedProductId ? "selected" : ""}>
      ${product.name}
    </option>
  `).join("");

  const product = getProduct(selectedProductId);
  const look = productLook(product);
  dom.selectedShakePreview.style.setProperty("--shake-color", look.color);
  dom.selectedShakePreview.style.setProperty("--shake-dark", look.colorDark);
  dom.selectedShakePreview.style.setProperty("--shake-soft", look.colorSoft);
  dom.selectedShakePreview.style.setProperty("--shake-accent", look.accent);
  dom.selectedShakePreview.innerHTML = `
    <div class="selected-art ${product?.image ? "with-photo" : ""}" aria-hidden="true">
      ${product?.image ? imageMarkup(product.image, product.name, "") : "<span></span>"}
    </div>
    <div>
      <p class="kicker">Selecionado</p>
      <h3>${product?.name || "Escolha um produto"}</h3>
      <small>${product?.category || "Cardapio"} | a partir de ${money(Math.min(...SIZES.map((size) => Number(product?.prices?.[size]) || 0)))}</small>
    </div>
  `;
  dom.sizeOptions.innerHTML = SIZES.map((size) => `
    <label>
      <input type="radio" name="size" value="${size}" ${size === selectedSize ? "checked" : ""}>
      <span>${size}ml</span>
      <small>${money(product?.prices?.[size] || 0)}</small>
    </label>
  `).join("");

  dom.addonList.innerHTML = state.addons.map((addon) => `
    <label class="addon-item">
      <span>
        <input type="checkbox" value="${addon.id}" ${selectedAddonIds.has(addon.id) ? "checked" : ""}>
        ${addon.name}
      </span>
      <span class="addon-price">${money(addon.price)}</span>
    </label>
  `).join("");

  updateItemPreview();
}

function updateItemPreview() {
  const qty = clampQty(dom.itemQty.value);
  const previewItem = {
    productId: selectedProductId,
    size: selectedSize,
    addonIds: [...selectedAddonIds],
    qty
  };
  dom.itemTotal.textContent = money(calculateItem(previewItem).total);
}

function clampQty(value) {
  const parsed = Number(value) || 1;
  return Math.max(1, Math.min(20, Math.round(parsed)));
}

function renderCart() {
  dom.cartList.innerHTML = "";
  dom.emptyCart.style.display = cart.length ? "none" : "block";

  cart.forEach((item) => {
    const product = getProduct(item.productId);
    const addons = item.addonIds.map((addonId) => getAddon(addonId)?.name).filter(Boolean);
    const calculated = calculateItem(item);
    const cartItem = document.createElement("article");
    cartItem.className = "cart-item";
    cartItem.innerHTML = `
      <div class="cart-item-main">
        <div>
          <strong>${item.qty}x ${product?.name || "Produto"}</strong>
          <span>${item.size}ml</span>
        </div>
        <strong>${money(calculated.total)}</strong>
      </div>
      <small>${addons.length ? addons.join(", ") : "Sem adicionais"}</small>
      ${item.note ? `<small>Obs: ${item.note}</small>` : ""}
      <button class="text-button" type="button" data-remove-cart="${item.id}">Remover</button>
    `;
    dom.cartList.appendChild(cartItem);
  });

  const totals = cartTotals();
  dom.cartTotal.textContent = money(totals.total);
}

function renderTracking() {
  const order = state.orders.find((item) => item.id === state.activeOrderId);

  if (!order) {
    dom.trackingResult.innerHTML = `<div class="empty-state">Nenhum pedido em acompanhamento.</div>`;
    return;
  }

  const totals = orderTotals(order);
  dom.trackingResult.innerHTML = `
    <article class="tracking-card">
      <div>
        <p class="kicker">Pedido #${String(order.number).padStart(3, "0")}</p>
        <h3>Status: ${order.status}</h3>
        <small>${order.items.length} item(ns) | ${money(totals.total)} | ${order.paymentMethod} | ${orderDeliveryLabel(order)}</small>
        <small>${deliveryAddressLine(order.delivery)}</small>
      </div>
      <div class="tracking-actions">
        ${getStatusPill(order.status)}
      </div>
    </article>
    <section class="tracking-note">
      <strong>Pedido enviado para a cozinha.</strong>
      <small>Guarde o numero do pedido para acompanhar o preparo.</small>
    </section>
  `;
}

function renderKitchen() {
  const openStatuses = ["Recebido", "Em preparo", "Pronto"];
  const openOrders = state.orders.filter((order) => openStatuses.includes(order.status));

  dom.kitchenSummary.innerHTML = openStatuses.map((status) => {
    const count = openOrders.filter((order) => order.status === status).length;
    return `<span class="status-pill ${STATUS_CLASS[status]}">${status}: ${count}</span>`;
  }).join("");

  dom.kitchenBoard.innerHTML = openStatuses.map((status) => {
    const orders = openOrders.filter((order) => order.status === status);
    return `
      <section class="status-column">
        <div class="status-column-head">
          <h2>${status}</h2>
          <span class="count-pill">${orders.length}</span>
        </div>
        <div class="order-stack">
          ${orders.length ? orders.map(renderKitchenOrderCard).join("") : `<div class="empty-state">Sem pedidos.</div>`}
        </div>
      </section>
    `;
  }).join("");
}

function renderKitchenOrderCard(order) {
  const nextStatus = NEXT_STATUS[order.status];

  return `
    <article class="order-card">
      <div class="order-card-head">
        <strong>#${String(order.number).padStart(3, "0")}</strong>
        ${getStatusPill(order.status)}
      </div>
      <small>${orderDeliveryLabel(order)}</small>
      <ul class="order-items">
        ${order.items.map((item) => {
          const product = getProduct(item.productId);
          const addons = item.addonIds.map((addonId) => getAddon(addonId)?.name).filter(Boolean);
          return `<li>${item.qty}x ${product?.name || "Produto"} ${item.size}ml${addons.length ? ` + ${addons.join(", ")}` : ""}${item.note ? ` | ${item.note}` : ""}</li>`;
        }).join("")}
      </ul>
      <div class="order-card-foot">
        <small>${formatOrderTime(order.createdAt)}</small>
        <div class="order-actions">
          ${nextStatus ? `<button class="small-action" type="button" data-order-status="${order.id}" data-next-status="${nextStatus}">${nextStatus}</button>` : ""}
          <button class="small-action" type="button" data-print-order="${order.id}" data-print-type="kitchen">Cozinha</button>
          <button class="danger-action" type="button" data-order-status="${order.id}" data-next-status="Cancelado">Cancelar</button>
        </div>
      </div>
    </article>
  `;
}

function renderAdminMetrics() {
  const validOrders = state.orders.filter((order) => order.status !== "Cancelado");
  const openOrders = state.orders.filter((order) => ["Recebido", "Em preparo", "Pronto"].includes(order.status));
  const revenue = validOrders.reduce((total, order) => total + orderTotals(order).total, 0);
  const cost = validOrders.reduce((total, order) => total + orderTotals(order).cost, 0);
  const profit = revenue - cost;
  const cmv = revenue > 0 ? (cost / revenue) * 100 : 0;

  dom.adminMetrics.innerHTML = [
    metricMarkup("Pedidos abertos", openOrders.length, "Fila atual"),
    metricMarkup("Receita", money(revenue), "Pedidos nao cancelados"),
    metricMarkup("Lucro bruto", money(profit), "Venda menos custo"),
    metricMarkup("CMV medio", percent(cmv), "Custo sobre venda")
  ].join("");
}

function metricMarkup(label, value, helper) {
  return `
    <article class="metric-card">
      <span>${label}</span>
      <strong>${value}</strong>
      <small>${helper}</small>
    </article>
  `;
}

function renderAdminOrders() {
  const filter = dom.orderStatusFilter.value || "all";
  const orders = [...state.orders]
    .filter((order) => filter === "all" || order.status === filter)
    .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

  dom.adminOrdersTable.innerHTML = orders.length ? orders.map((order) => {
    const totals = orderTotals(order);
    return `
      <tr>
        <td>
          <strong>#${String(order.number).padStart(3, "0")}</strong>
          <small>${formatOrderTime(order.createdAt)} | ${order.paymentMethod} | ${orderDeliveryLabel(order)}</small>
        </td>
        <td>${order.items.map((item) => {
          const product = getProduct(item.productId);
          return `<div>${item.qty}x ${product?.name || "Produto"} ${item.size}ml</div>`;
        }).join("")}</td>
        <td>
          <strong>${money(totals.total)}</strong>
          <small>Produtos ${money(orderSubtotal(order))}</small>
        </td>
        <td>
          <select class="order-status-select" data-order-id="${order.id}">
            ${STATUS_LIST.map((status) => `<option value="${status}" ${status === order.status ? "selected" : ""}>${status}</option>`).join("")}
          </select>
        </td>
        <td>
          ${NEXT_STATUS[order.status] ? `<button class="small-action" type="button" data-order-status="${order.id}" data-next-status="${NEXT_STATUS[order.status]}">${NEXT_STATUS[order.status]}</button>` : getStatusPill(order.status)}
          <button class="small-action" type="button" data-print-order="${order.id}" data-print-type="kitchen">Cozinha</button>
        </td>
      </tr>
    `;
  }).join("") : `<tr><td colspan="5">Nenhum pedido encontrado.</td></tr>`;
}

function renderProductsTable() {
  dom.productsTable.innerHTML = state.products.map((product) => `
    <tr>
      <td>
        <strong>${product.name}</strong>
        <small>${product.category}</small>
      </td>
      ${SIZES.map((size) => `
        <td>
          <input class="table-input product-price-input" type="number" min="0" step="0.01" value="${product.prices[size]}" data-product-id="${product.id}" data-size="${size}">
        </td>
      `).join("")}
      <td>
        <label class="switch-row">
          <input class="product-active-toggle" type="checkbox" data-product-id="${product.id}" ${product.active !== false ? "checked" : ""}>
          Ativo
        </label>
      </td>
    </tr>
  `).join("");
}

function renderIngredientsTable() {
  dom.ingredientsTable.innerHTML = state.ingredients.map((ingredient) => `
    <tr>
      <td><strong>${ingredient.name}</strong></td>
      <td>${ingredient.unit}</td>
      <td>${formatNumber(ingredient.stock)} ${ingredient.unit}</td>
      <td>${formatNumber(ingredient.minStock)} ${ingredient.unit}</td>
      <td>
        <input class="table-input ingredient-cost-input" type="number" min="0" step="0.0001" value="${ingredient.costPerUnit}" data-ingredient-id="${ingredient.id}">
      </td>
      <td>
        <button class="small-action" type="button" data-edit-ingredient="${ingredient.id}">Editar</button>
      </td>
    </tr>
  `).join("");
}

function renderIngredientFormState() {
  const isEditing = Boolean(editingIngredientId && getIngredient(editingIngredientId));

  if (editingIngredientId && !isEditing) {
    editingIngredientId = "";
    dom.ingredientForm.reset();
  }

  dom.ingredientFormTitle.textContent = isEditing ? "Editar ingrediente" : "Novo ingrediente";
  dom.ingredientSubmit.textContent = isEditing ? "Salvar alteracoes" : "Cadastrar ingrediente";
  dom.cancelIngredientEdit.hidden = !isEditing;
}

function renderRecipePanel() {
  if (!getProduct(selectedRecipeProductId)) {
    selectedRecipeProductId = state.products[0]?.id || "";
  }

  dom.recipeProductSelect.innerHTML = state.products.map((product) => `
    <option value="${product.id}" ${product.id === selectedRecipeProductId ? "selected" : ""}>${product.name}</option>
  `).join("");

  dom.recipeIngredientSelect.innerHTML = state.ingredients.map((ingredient) => `
    <option value="${ingredient.id}">${ingredient.name} (${ingredient.unit})</option>
  `).join("");

  const product = getProduct(selectedRecipeProductId) || state.products[0];
  const size = dom.recipeSizeSelect.value || "500";
  if (!product) {
    dom.recipeSummary.innerHTML = "";
    dom.recipeTable.innerHTML = `<tr><td colspan="4">Cadastre um produto.</td></tr>`;
    return;
  }

  const cost = recipeCost(product, size);
  const price = Number(product.prices[size]) || 0;
  const profit = price - cost;
  const cmv = price > 0 ? (cost / price) * 100 : 0;

  dom.recipeSummary.innerHTML = [
    recipeSummaryItem("Custo total", money(cost)),
    recipeSummaryItem("Preco de venda", money(price)),
    recipeSummaryItem("Lucro bruto", money(profit)),
    recipeSummaryItem("CMV", percent(cmv))
  ].join("");

  dom.recipeTable.innerHTML = product.recipe.length ? product.recipe.map((entry) => {
    const ingredient = getIngredient(entry.ingredientId);
    const quantity = getQuantityForSize(entry, size);
    const costValue = quantity * (Number(ingredient?.costPerUnit) || 0);
    return `
      <tr>
        <td>
          <strong>${ingredient?.name || "Ingrediente removido"}</strong>
          <small>${ingredient?.unit || ""}</small>
        </td>
        <td>
          <input class="table-input recipe-qty-input" type="number" min="0" step="0.01" value="${quantity}" data-product-id="${product.id}" data-ingredient-id="${entry.ingredientId}" data-size="${size}">
        </td>
        <td>${money(costValue)}</td>
        <td>
          <button class="danger-action" type="button" data-remove-recipe="${entry.ingredientId}" data-product-id="${product.id}">Remover</button>
        </td>
      </tr>
    `;
  }).join("") : `<tr><td colspan="4">Nenhum item na ficha tecnica.</td></tr>`;
}

function recipeSummaryItem(label, value) {
  return `
    <div class="recipe-summary-item">
      <span>${label}</span>
      <strong>${value}</strong>
    </div>
  `;
}

function renderStock() {
  const lowItems = state.ingredients.filter((ingredient) => Number(ingredient.stock) <= Number(ingredient.minStock));
  dom.lowStockCount.textContent = `${lowItems.length} alertas`;

  dom.stockGrid.innerHTML = state.ingredients.map((ingredient) => {
    const stock = Number(ingredient.stock) || 0;
    const min = Number(ingredient.minStock) || 0;
    const low = stock <= min;
    const percentWidth = min > 0 ? Math.min(100, (stock / (min * 2)) * 100) : 100;

    return `
      <article class="stock-card ${low ? "low" : ""}">
        <div class="order-card-head">
          <strong>${ingredient.name}</strong>
          <span class="stock-pill">${formatNumber(stock)} ${ingredient.unit}</span>
        </div>
        <small>Minimo: ${formatNumber(min)} ${ingredient.unit} | Custo: ${money(ingredient.costPerUnit)} / ${ingredient.unit}</small>
        <div class="stock-progress" aria-hidden="true"><span style="width: ${percentWidth}%"></span></div>
        <div class="stock-actions">
          <input type="number" min="0" step="0.01" placeholder="Quantidade" data-stock-input="${ingredient.id}">
          <button class="small-action" type="button" data-stock-add="${ingredient.id}">Entrada</button>
          <button class="danger-action" type="button" data-stock-remove="${ingredient.id}">Saida</button>
        </div>
      </article>
    `;
  }).join("");
}

function renderCmvTable() {
  dom.cmvTable.innerHTML = state.products.flatMap((product) => {
    return SIZES.map((size) => {
      const cost = recipeCost(product, size);
      const price = Number(product.prices[size]) || 0;
      const profit = price - cost;
      const cmv = price > 0 ? (cost / price) * 100 : 0;
      return `
        <tr>
          <td><strong>${product.name}</strong></td>
          <td>${size}ml</td>
          <td>${money(cost)}</td>
          <td>${money(price)}</td>
          <td>${money(profit)}</td>
          <td>${percent(cmv)}</td>
        </tr>
      `;
    });
  }).join("");
}

function renderReports() {
  const completedOrders = state.orders.filter((order) => order.status === "Entregue");
  const validOrders = state.orders.filter((order) => order.status !== "Cancelado");
  const revenue = validOrders.reduce((total, order) => total + orderTotals(order).total, 0);
  const cost = validOrders.reduce((total, order) => total + orderTotals(order).cost, 0);
  const profit = revenue - cost;
  const ticket = validOrders.length ? revenue / validOrders.length : 0;

  dom.reportMetrics.innerHTML = [
    metricMarkup("Pedidos vendidos", validOrders.length, `${completedOrders.length} entregues`),
    metricMarkup("Faturamento", money(revenue), "Pedidos nao cancelados"),
    metricMarkup("Ticket medio", money(ticket), "Media por pedido"),
    metricMarkup("Lucro bruto", money(profit), "Receita menos CMV")
  ].join("");

  renderSalesBars(validOrders);
  renderSalesTable(validOrders);
}

function renderSalesBars(orders) {
  const totalsByProduct = {};

  orders.forEach((order) => {
    order.items.forEach((item) => {
      totalsByProduct[item.productId] = (totalsByProduct[item.productId] || 0) + Number(item.qty || 1);
    });
  });

  const rows = Object.entries(totalsByProduct)
    .map(([productId, qty]) => ({ product: getProduct(productId), qty }))
    .filter((row) => row.product)
    .sort((a, b) => b.qty - a.qty);

  const max = Math.max(...rows.map((row) => row.qty), 1);

  dom.salesBars.innerHTML = rows.length ? rows.map((row) => `
    <div class="sales-bar">
      <div class="sales-bar-head">
        <span>${row.product.name}</span>
        <strong>${row.qty} un</strong>
      </div>
      <div class="bar-track"><span style="width: ${(row.qty / max) * 100}%"></span></div>
    </div>
  `).join("") : `<div class="empty-state">Nenhuma venda registrada.</div>`;
}

function renderSalesTable(orders) {
  const rows = [...orders].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

  dom.salesTable.innerHTML = rows.length ? rows.map((order) => {
    const totals = orderTotals(order);
    return `
      <tr>
        <td>
          <strong>#${String(order.number).padStart(3, "0")}</strong>
          <small>${formatOrderTime(order.createdAt)}</small>
        </td>
        <td>${getStatusPill(order.status)}</td>
        <td>${money(totals.total)}</td>
        <td>${money(totals.profit)}</td>
      </tr>
    `;
  }).join("") : `<tr><td colspan="4">Nenhuma venda registrada.</td></tr>`;
}

function renderAll() {
  renderLayoutSettings();
  renderProductCatalog();
  renderBuilder();
  renderCart();
  renderTracking();
  renderKitchen();
  renderAdminMetrics();
  renderAdminOrders();
  renderProductsTable();
  renderIngredientsTable();
  renderIngredientFormState();
  renderRecipePanel();
  renderStock();
  renderCmvTable();
  renderReports();
}

function formatOrderTime(value) {
  if (!value) {
    return "";
  }

  return new Intl.DateTimeFormat("pt-BR", {
    day: "2-digit",
    month: "2-digit",
    hour: "2-digit",
    minute: "2-digit"
  }).format(new Date(value));
}

function addItemToCart() {
  if (!isStoreOpen()) {
    showToast(closedMessage());
    return;
  }

  const item = {
    id: uid("cart"),
    productId: selectedProductId,
    size: selectedSize,
    addonIds: [...selectedAddonIds],
    note: dom.itemNote.value.trim(),
    qty: clampQty(dom.itemQty.value)
  };

  cart.push(item);
  dom.itemNote.value = "";
  dom.itemQty.value = "1";
  selectedAddonIds = new Set();
  renderBuilder();
  renderCart();
  showToast("Item adicionado ao carrinho.");
}

function finishOrder() {
  if (!isStoreOpen()) {
    showToast(closedMessage());
    return;
  }

  if (!cart.length) {
    showToast("Adicione pelo menos um item ao carrinho.");
    return;
  }

  if (!validateDeliveryForm()) {
    return;
  }

  const usage = usageForItems(cart);
  const problems = stockProblemsForUsage(usage);
  if (problems.length) {
    const first = problems[0];
    showToast(`Estoque insuficiente: ${first.ingredient?.name || "ingrediente"}.`);
    return;
  }

  const totals = cartTotals();
  const delivery = getDeliveryFromForm();
  state.lastOrderNumber += 1;

  const order = {
    id: uid("order"),
    number: state.lastOrderNumber,
    status: "Recebido",
    paymentMethod: dom.paymentMethod.value,
    delivery,
    items: cart.map((item) => ({ ...item })),
    subtotal: totals.subtotal,
    deliveryFee: totals.deliveryFee,
    total: totals.total,
    cost: totals.cost,
    stockApplied: true,
    stockUsage: usage,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  };

  moveStockUsage(usage, -1);
  state.orders.push(order);
  state.activeOrderId = order.id;
  cart = [];
  clearDeliveryForm();
  saveState();
  dom.trackNumber.value = order.number;
  renderAll();
  switchView("tracking");
  requestAnimationFrame(() => {
    dom.trackingResult.scrollIntoView({ behavior: "smooth", block: "start" });
  });
  showToast(`Pedido #${String(order.number).padStart(3, "0")} recebido.`);
}

function updateOrderStatus(orderId, nextStatus) {
  const order = state.orders.find((item) => item.id === orderId);
  if (!order || order.status === nextStatus) {
    return;
  }

  const previousStatus = order.status;
  const usage = order.stockUsage || usageForItems(order.items);

  if (nextStatus === "Cancelado" && order.stockApplied) {
    moveStockUsage(usage, 1);
    order.stockApplied = false;
  }

  if (previousStatus === "Cancelado" && nextStatus !== "Cancelado" && !order.stockApplied) {
    const problems = stockProblemsForUsage(usage);
    if (problems.length) {
      const first = problems[0];
      showToast(`Estoque insuficiente para reabrir: ${first.ingredient?.name || "ingrediente"}.`);
      renderAll();
      return;
    }

    moveStockUsage(usage, -1);
    order.stockApplied = true;
  }

  order.status = nextStatus;
  order.updatedAt = new Date().toISOString();
  saveState();
  renderAll();
  showToast(`Pedido #${String(order.number).padStart(3, "0")}: ${nextStatus}.`);
}

function orderItemRows(order, showPrices) {
  return order.items.map((item) => {
    const product = getProduct(item.productId);
    const addons = item.addonIds.map((addonId) => getAddon(addonId)?.name).filter(Boolean);
    const calculated = calculateItem(item);
    return `
      <tr>
        <td>
          <strong>${item.qty}x ${escapeAttribute(product?.name || "Produto")} ${item.size}ml</strong>
          <small>${addons.length ? escapeAttribute(addons.join(", ")) : "Sem adicionais"}</small>
          ${item.note ? `<small>Obs: ${escapeAttribute(item.note)}</small>` : ""}
        </td>
        ${showPrices ? `<td>${money(calculated.total)}</td>` : ""}
      </tr>
    `;
  }).join("");
}

function buildPrintHtml(order, type) {
  const isCustomer = type === "customer";
  const totals = orderTotals(order);
  const title = isCustomer ? "Via do cliente" : "Via da cozinha";
  const address = deliveryAddressLine(order.delivery);

  return `
<!DOCTYPE html>
<html lang="pt-BR">
<head>
  <meta charset="UTF-8">
  <title>Pedido #${String(order.number).padStart(3, "0")} - ${title}</title>
  <style>
    body { margin: 0; padding: 18px; color: #111; font: 14px Arial, sans-serif; }
    .ticket { max-width: 360px; margin: 0 auto; }
    h1, h2, p { margin: 0; }
    h1 { font-size: 22px; }
    h2 { margin-top: 4px; font-size: 16px; font-weight: 700; }
    .meta { margin: 14px 0; padding: 10px 0; border-top: 1px dashed #111; border-bottom: 1px dashed #111; }
    .meta p, small { display: block; line-height: 1.45; }
    table { width: 100%; border-collapse: collapse; margin-top: 10px; }
    td { padding: 8px 0; border-bottom: 1px dashed #bbb; vertical-align: top; }
    td:last-child { text-align: right; white-space: nowrap; }
    .totals { display: grid; gap: 4px; margin-top: 12px; }
    .totals div { display: flex; justify-content: space-between; gap: 12px; }
    .grand { padding-top: 8px; border-top: 1px solid #111; font-size: 17px; font-weight: 700; }
    @media print { body { padding: 0; } .ticket { max-width: none; } }
  </style>
</head>
<body>
  <main class="ticket">
    <h1>Pedido #${String(order.number).padStart(3, "0")}</h1>
    <h2>${title}</h2>
    <section class="meta">
      <p>Status: ${escapeAttribute(order.status)}</p>
      <p>Horario: ${formatOrderTime(order.createdAt)}</p>
      <p>Pagamento: ${escapeAttribute(order.paymentMethod)}</p>
      <p>${escapeAttribute(orderDeliveryLabel(order))}</p>
      <small>${escapeAttribute(address)}</small>
    </section>
    <table>
      <tbody>${orderItemRows(order, isCustomer)}</tbody>
    </table>
    ${isCustomer ? `
      <section class="totals">
        <div><span>Produtos</span><strong>${money(orderSubtotal(order))}</strong></div>
        ${orderDeliveryFee(order) > 0 ? `<div><span>Entrega</span><strong>${money(orderDeliveryFee(order))}</strong></div>` : ""}
        <div class="grand"><span>Total</span><strong>${money(totals.total)}</strong></div>
      </section>
    ` : ""}
  </main>
  <script>
    window.addEventListener("load", () => {
      window.print();
    });
  </script>
</body>
</html>`;
}

function printOrder(orderId, type) {
  const order = state.orders.find((item) => item.id === orderId);
  if (!order) {
    showToast("Pedido nao encontrado para impressao.");
    return;
  }

  const printWindow = window.open("", "_blank", "width=420,height=720");
  if (!printWindow) {
    showToast("Permita pop-ups para imprimir a comanda.");
    return;
  }

  printWindow.document.open();
  printWindow.document.write(buildPrintHtml(order, type));
  printWindow.document.close();
}

function createProduct(event) {
  event.preventDefault();
  const name = document.getElementById("newProductName").value.trim();
  const category = document.getElementById("newProductCategory").value.trim();
  const price300 = Number(document.getElementById("newPrice300").value);
  const price500 = Number(document.getElementById("newPrice500").value);
  const price700 = Number(document.getElementById("newPrice700").value);

  if (!name || !category) {
    return;
  }

  const idBase = slugify(name);
  const id = state.products.some((product) => product.id === idBase) ? uid(idBase) : idBase;

  state.products.push({
    id,
    name,
    category,
    description: "Produto cadastrado no painel administrativo.",
    active: true,
    prices: { 300: price300, 500: price500, 700: price700 },
    recipe: [
      { ingredientId: "sorvete", quantities: { 300: 150, 500: 250, 700: 350 } },
      { ingredientId: "leite", quantities: { 300: 90, 500: 150, 700: 210 } },
      { ingredientId: "copo_tampa", quantities: { 300: 1, 500: 1, 700: 1 } },
      { ingredientId: "canudo", quantities: { 300: 1, 500: 1, 700: 1 } }
    ].filter((entry) => getIngredient(entry.ingredientId))
  });

  selectedProductId = id;
  selectedRecipeProductId = id;
  event.target.reset();
  saveState();
  renderAll();
  showToast("Produto cadastrado.");
}

function saveIngredient(event) {
  event.preventDefault();
  const name = document.getElementById("newIngredientName").value.trim();
  const unit = document.getElementById("newIngredientUnit").value;
  const stock = parseDecimal(document.getElementById("newIngredientStock").value);
  const minStock = parseDecimal(document.getElementById("newIngredientMin").value);
  const costPerUnit = parseDecimal(document.getElementById("newIngredientCost").value);

  if (!name) {
    return;
  }

  if (editingIngredientId) {
    const ingredient = getIngredient(editingIngredientId);
    if (!ingredient) {
      editingIngredientId = "";
      renderIngredientFormState();
      showToast("Ingrediente nao encontrado.");
      return;
    }

    Object.assign(ingredient, { name, unit, stock, minStock, costPerUnit });
    editingIngredientId = "";
    event.target.reset();
    saveState();
    renderAll();
    showToast("Ingrediente atualizado.");
    return;
  }

  const idBase = slugify(name);
  const id = state.ingredients.some((ingredient) => ingredient.id === idBase) ? uid(idBase) : idBase;
  state.ingredients.push({ id, name, unit, stock, minStock, costPerUnit });
  event.target.reset();
  saveState();
  renderAll();
  showToast("Ingrediente cadastrado.");
}

function editIngredient(ingredientId) {
  const ingredient = getIngredient(ingredientId);
  if (!ingredient) {
    return;
  }

  editingIngredientId = ingredient.id;
  document.getElementById("newIngredientName").value = ingredient.name;
  document.getElementById("newIngredientUnit").value = ingredient.unit;
  document.getElementById("newIngredientStock").value = Number(ingredient.stock) || 0;
  document.getElementById("newIngredientMin").value = Number(ingredient.minStock) || 0;
  document.getElementById("newIngredientCost").value = Number(ingredient.costPerUnit) || 0;
  renderIngredientFormState();
  dom.ingredientForm.scrollIntoView({ behavior: "smooth", block: "start" });
  document.getElementById("newIngredientName").focus();
}

function cancelIngredientEdit() {
  editingIngredientId = "";
  dom.ingredientForm.reset();
  renderIngredientFormState();
}

function updateProductPrice(input) {
  const product = getProduct(input.dataset.productId);
  if (!product) {
    return;
  }

  product.prices[input.dataset.size] = Number(input.value) || 0;
  saveState();
  renderAll();
}

function updateIngredientCost(input) {
  const ingredient = getIngredient(input.dataset.ingredientId);
  if (!ingredient) {
    return;
  }

  ingredient.costPerUnit = parseDecimal(input.value);
  saveState();
  renderAll();
}

function updateRecipeQuantity(input) {
  const product = getProduct(input.dataset.productId);
  if (!product) {
    return;
  }

  const entry = product.recipe.find((item) => item.ingredientId === input.dataset.ingredientId);
  if (!entry) {
    return;
  }

  entry.quantities = entry.quantities || { 300: 0, 500: 0, 700: 0 };
  entry.quantities[input.dataset.size] = Number(input.value) || 0;
  saveState();
  renderAll();
}

function addRecipeItem(event) {
  event.preventDefault();
  const product = getProduct(selectedRecipeProductId);
  const ingredientId = dom.recipeIngredientSelect.value;
  const qty = Number(dom.recipeIngredientQty.value);
  const size = dom.recipeSizeSelect.value;

  if (!product || !ingredientId || qty <= 0) {
    return;
  }

  let entry = product.recipe.find((item) => item.ingredientId === ingredientId);
  if (!entry) {
    entry = { ingredientId, quantities: { 300: 0, 500: 0, 700: 0 } };
    product.recipe.push(entry);
  }

  entry.quantities = entry.quantities || { 300: 0, 500: 0, 700: 0 };
  entry.quantities[size] = (Number(entry.quantities[size]) || 0) + qty;
  dom.recipeIngredientQty.value = "";
  saveState();
  renderAll();
  showToast("Item adicionado na ficha tecnica.");
}

function removeRecipeItem(productId, ingredientId) {
  const product = getProduct(productId);
  if (!product) {
    return;
  }

  product.recipe = product.recipe.filter((entry) => entry.ingredientId !== ingredientId);
  saveState();
  renderAll();
  showToast("Item removido da ficha tecnica.");
}

function adjustStock(ingredientId, direction) {
  const ingredient = getIngredient(ingredientId);
  const input = dom.stockGrid.querySelector(`[data-stock-input="${ingredientId}"]`);
  const amount = parseDecimal(input?.value);

  if (!ingredient || amount <= 0) {
    showToast("Informe uma quantidade de estoque.");
    return;
  }

  ingredient.stock = Math.max(0, Number(ingredient.stock) + amount * direction);
  saveState();
  renderAll();
  showToast(direction > 0 ? "Entrada registrada." : "Saida registrada.");
}

function imageFileToDataUrl(file, maxSize = 1400) {
  return new Promise((resolve, reject) => {
    if (!file || !file.type.startsWith("image/")) {
      reject(new Error("Escolha um arquivo de imagem."));
      return;
    }

    const reader = new FileReader();
    reader.onerror = () => reject(new Error("Nao foi possivel ler a imagem."));
    reader.onload = () => {
      const image = new Image();
      image.onerror = () => resolve(reader.result);
      image.onload = () => {
        const scale = Math.min(1, maxSize / Math.max(image.width, image.height));

        if (scale === 1 && file.size <= 900000) {
          resolve(reader.result);
          return;
        }

        const canvas = document.createElement("canvas");
        canvas.width = Math.max(1, Math.round(image.width * scale));
        canvas.height = Math.max(1, Math.round(image.height * scale));
        const context = canvas.getContext("2d");
        context.drawImage(image, 0, 0, canvas.width, canvas.height);
        resolve(canvas.toDataURL("image/jpeg", 0.84));
      };
      image.src = reader.result;
    };
    reader.readAsDataURL(file);
  });
}

async function saveLayoutImage(type, file) {
  const layout = getLayout();
  const previousImage = layout.images[type];
  try {
    layout.images[type] = await imageFileToDataUrl(file);
    if (!saveState()) {
      layout.images[type] = previousImage;
      return;
    }
    renderAll();
    showToast("Foto atualizada.");
  } catch (error) {
    showToast(error.message);
  }
}

async function saveProductImage(productId, file) {
  const product = getProduct(productId);
  if (!product) {
    return;
  }

  const previousImage = product.image || "";
  try {
    product.image = await imageFileToDataUrl(file);
    if (!saveState()) {
      product.image = previousImage;
      return;
    }
    renderAll();
    showToast("Foto do produto atualizada.");
  } catch (error) {
    showToast(error.message);
  }
}

function removeLayoutImage(type) {
  getLayout().images[type] = "";
  saveState();
  renderAll();
  showToast("Foto removida.");
}

function removeProductImage(productId) {
  const product = getProduct(productId);
  if (!product) {
    return;
  }

  product.image = "";
  saveState();
  renderAll();
  showToast("Foto do produto removida.");
}

function updatePalette() {
  const layout = getLayout();
  layout.palette = {
    primary: dom.palettePrimary.value,
    dark: dom.paletteDark.value,
    accent: dom.paletteAccent.value,
    background: dom.paletteBg.value
  };
  saveState();
  applyPalette();
  renderProductCatalog();
  renderBuilder();
}

function resetPalette() {
  getLayout().palette = { ...DEFAULT_PALETTE };
  saveState();
  renderAll();
  showToast("Paleta restaurada.");
}

function saveConfigChanges() {
  const layout = getLayout();

  layout.isOpen = dom.storeOpenToggle.checked;
  layout.closedMessage = dom.closedMessage.value.trim() || createDefaultLayout().closedMessage;
  layout.palette = {
    primary: dom.palettePrimary.value,
    dark: dom.paletteDark.value,
    accent: dom.paletteAccent.value,
    background: dom.paletteBg.value
  };

  saveState();
  renderAll();
  showToast("Configuracoes salvas.");
}

function openAdminShortcut(tabName, focusSelector) {
  switchView("admin");
  switchAdminTab(tabName);
  requestAnimationFrame(() => {
    const target = document.querySelector(focusSelector);
    target?.scrollIntoView({ behavior: "smooth", block: "start" });
    if (target && typeof target.focus === "function") {
      target.focus();
    }
  });
}

function resetDemoData() {
  state = createDefaultState();
  cart = [];
  selectedProductId = getActiveProducts()[0]?.id || "";
  selectedRecipeProductId = state.products[0]?.id || "";
  selectedSize = "500";
  selectedAddonIds = new Set();
  saveState();
  renderAll();
  showToast("Dados demo restaurados.");
}

function bindEvents() {
  dom.navButtons.forEach((button) => {
    button.addEventListener("click", () => switchView(button.dataset.view));
  });

  dom.openTracking.addEventListener("click", () => switchView("tracking"));

  dom.adminTabs.forEach((button) => {
    button.addEventListener("click", () => switchAdminTab(button.dataset.adminTab));
  });

  dom.productGrid.addEventListener("click", (event) => {
    const button = event.target.closest("[data-product-id]");
    if (!button) {
      return;
    }

    selectedProductId = button.dataset.productId;
    selectedAddonIds = new Set();
    renderProductCatalog();
    renderBuilder();
    if (window.matchMedia("(max-width: 1080px)").matches) {
      dom.selectedShakePreview.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  });

  dom.productSelect.addEventListener("change", () => {
    selectedProductId = dom.productSelect.value;
    selectedAddonIds = new Set();
    renderProductCatalog();
    renderBuilder();
  });

  dom.sizeOptions.addEventListener("change", (event) => {
    if (event.target.name === "size") {
      selectedSize = event.target.value;
      updateItemPreview();
    }
  });

  dom.addonList.addEventListener("change", () => {
    selectedAddonIds = new Set([...dom.addonList.querySelectorAll("input:checked")].map((input) => input.value));
    updateItemPreview();
  });

  dom.itemQty.addEventListener("input", () => {
    dom.itemQty.value = clampQty(dom.itemQty.value);
    updateItemPreview();
  });

  dom.decreaseQty.addEventListener("click", () => {
    dom.itemQty.value = clampQty(Number(dom.itemQty.value) - 1);
    updateItemPreview();
  });

  dom.increaseQty.addEventListener("click", () => {
    dom.itemQty.value = clampQty(Number(dom.itemQty.value) + 1);
    updateItemPreview();
  });

  dom.builderForm.addEventListener("submit", (event) => {
    event.preventDefault();
    addItemToCart();
  });

  dom.cartList.addEventListener("click", (event) => {
    const button = event.target.closest("[data-remove-cart]");
    if (!button) {
      return;
    }

    cart = cart.filter((item) => item.id !== button.dataset.removeCart);
    renderCart();
  });

  dom.clearCart.addEventListener("click", () => {
    cart = [];
    renderCart();
  });

  dom.finishOrder.addEventListener("click", finishOrder);

  dom.fulfillmentType.addEventListener("change", () => {
    renderDeliveryFields();
    renderCart();
  });

  [dom.customerName, dom.customerPhone, dom.deliveryAddress, dom.deliveryNumber, dom.deliveryReference].forEach((input) => {
    input.addEventListener("input", () => {
      renderDeliveryFields();
      renderCart();
    });
  });

  dom.trackOrder.addEventListener("click", () => {
    const number = Number(dom.trackNumber.value);
    const order = state.orders.find((item) => Number(item.number) === number);
    if (!order) {
      dom.trackingResult.innerHTML = `<div class="empty-state">Pedido nao encontrado.</div>`;
      return;
    }

    state.activeOrderId = order.id;
    saveState();
    renderTracking();
  });

  dom.trackingResult.addEventListener("click", (event) => {
    const button = event.target.closest("[data-print-order]");
    if (!button) {
      return;
    }

    printOrder(button.dataset.printOrder, button.dataset.printType);
  });

  dom.kitchenBoard.addEventListener("click", (event) => {
    const printButton = event.target.closest("[data-print-order]");
    if (printButton) {
      printOrder(printButton.dataset.printOrder, printButton.dataset.printType);
      return;
    }

    const button = event.target.closest("[data-order-status]");
    if (!button) {
      return;
    }

    updateOrderStatus(button.dataset.orderStatus, button.dataset.nextStatus);
  });

  dom.orderStatusFilter.addEventListener("change", renderAdminOrders);

  dom.adminOrdersTable.addEventListener("change", (event) => {
    if (event.target.classList.contains("order-status-select")) {
      updateOrderStatus(event.target.dataset.orderId, event.target.value);
    }
  });

  dom.adminOrdersTable.addEventListener("click", (event) => {
    const printButton = event.target.closest("[data-print-order]");
    if (printButton) {
      printOrder(printButton.dataset.printOrder, printButton.dataset.printType);
      return;
    }

    const button = event.target.closest("[data-order-status]");
    if (!button) {
      return;
    }

    updateOrderStatus(button.dataset.orderStatus, button.dataset.nextStatus);
  });

  dom.productForm.addEventListener("submit", createProduct);
  dom.ingredientForm.addEventListener("submit", saveIngredient);
  dom.cancelIngredientEdit.addEventListener("click", cancelIngredientEdit);

  dom.productsTable.addEventListener("change", (event) => {
    if (event.target.classList.contains("product-price-input")) {
      updateProductPrice(event.target);
    }

    if (event.target.classList.contains("product-active-toggle")) {
      const product = getProduct(event.target.dataset.productId);
      if (product) {
        product.active = event.target.checked;
        saveState();
        renderAll();
      }
    }
  });

  dom.ingredientsTable.addEventListener("change", (event) => {
    if (event.target.classList.contains("ingredient-cost-input")) {
      updateIngredientCost(event.target);
    }
  });

  dom.ingredientsTable.addEventListener("input", (event) => {
    if (!event.target.classList.contains("ingredient-cost-input")) {
      return;
    }

    const ingredient = getIngredient(event.target.dataset.ingredientId);
    if (ingredient) {
      ingredient.costPerUnit = parseDecimal(event.target.value);
      saveState();
    }
  });

  dom.ingredientsTable.addEventListener("click", (event) => {
    const button = event.target.closest("[data-edit-ingredient]");
    if (!button) {
      return;
    }

    editIngredient(button.dataset.editIngredient);
  });

  dom.recipeProductSelect.addEventListener("change", () => {
    selectedRecipeProductId = dom.recipeProductSelect.value;
    renderRecipePanel();
  });
  dom.recipeSizeSelect.addEventListener("change", renderRecipePanel);
  dom.recipeItemForm.addEventListener("submit", addRecipeItem);

  dom.recipeTable.addEventListener("change", (event) => {
    if (event.target.classList.contains("recipe-qty-input")) {
      updateRecipeQuantity(event.target);
    }
  });

  dom.recipeTable.addEventListener("click", (event) => {
    const button = event.target.closest("[data-remove-recipe]");
    if (!button) {
      return;
    }

    removeRecipeItem(button.dataset.productId, button.dataset.removeRecipe);
  });

  dom.stockGrid.addEventListener("click", (event) => {
    const addButton = event.target.closest("[data-stock-add]");
    const removeButton = event.target.closest("[data-stock-remove]");

    if (addButton) {
      adjustStock(addButton.dataset.stockAdd, 1);
    }

    if (removeButton) {
      adjustStock(removeButton.dataset.stockRemove, -1);
    }
  });

  dom.storeOpenToggle.addEventListener("change", () => {
    getLayout().isOpen = dom.storeOpenToggle.checked;
    saveState();
    renderAll();
    showToast(dom.storeOpenToggle.checked ? "Loja aberta para pedidos." : "Loja fechada para pedidos.");
  });

  dom.closedMessage.addEventListener("input", () => {
    getLayout().closedMessage = dom.closedMessage.value.trim() || createDefaultLayout().closedMessage;
    saveState();
    renderStoreStatus();
  });

  dom.saveConfig.addEventListener("click", saveConfigChanges);

  dom.paletteForm.addEventListener("input", (event) => {
    if (event.target.type === "color") {
      updatePalette();
    }
  });

  dom.resetPalette.addEventListener("click", resetPalette);

  dom.newProductShortcut.addEventListener("click", () => {
    openAdminShortcut("products", "#newProductName");
  });

  dom.newIngredientShortcut.addEventListener("click", () => {
    openAdminShortcut("ingredients", "#newIngredientName");
  });

  dom.logoImageInput.addEventListener("change", (event) => {
    saveLayoutImage("logo", event.target.files[0]);
    event.target.value = "";
  });

  dom.heroImageInput.addEventListener("change", (event) => {
    saveLayoutImage("hero", event.target.files[0]);
    event.target.value = "";
  });

  document.addEventListener("click", (event) => {
    const removeLayoutButton = event.target.closest("[data-remove-layout-image]");
    if (removeLayoutButton) {
      removeLayoutImage(removeLayoutButton.dataset.removeLayoutImage);
    }
  });

  dom.productImageSettings.addEventListener("change", (event) => {
    if (event.target.matches("[data-product-image]")) {
      saveProductImage(event.target.dataset.productImage, event.target.files[0]);
      event.target.value = "";
    }
  });

  dom.productImageSettings.addEventListener("click", (event) => {
    const button = event.target.closest("[data-remove-product-image]");
    if (!button) {
      return;
    }

    removeProductImage(button.dataset.removeProductImage);
  });

  dom.resetDemo.addEventListener("click", resetDemoData);

  window.addEventListener("storage", (event) => {
    if (event.key === STORAGE_KEY) {
      state = loadState();
      renderAll();
    }
  });

  window.addEventListener("hashchange", () => {
    const routeView = viewFromHash();
    if (routeView) {
      switchView(routeView, false);
    }
  });
}

bindEvents();
switchView(activeView);
switchAdminTab(activeAdminTab);
renderAll();
