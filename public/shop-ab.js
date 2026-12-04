"use strict";

(() => {
  const product = {
    name: "White T-shirt",
    price: 28,
    sizes: ["S", "M", "L", "XL"],
  };

  const storageKey = "the-edit-demo-orders";
  const get = (id) => document.getElementById(id);
  const money = (amount) => `$${amount.toFixed(2)}`;
  const bag = [];
  const form = get("product-form");

  const total = () =>
    bag.reduce((sum, item) => sum + item.quantity * product.price, 0);

  const count = () => bag.reduce((sum, item) => sum + item.quantity, 0);

  const showError = (id, message) => {
    get(id).textContent = message;
    get(id).hidden = !message;
  };

  function renderBag() {
    get("bag-count").textContent = String(count());
    get("bag-total").textContent = money(total());
    get("clear-bag").disabled = bag.length === 0;
    get("place-order").disabled = bag.length === 0;
    get("bag-items").replaceChildren();

    bag.forEach((item) => {
      const li = document.createElement("li");
      li.textContent = `${product.name} | Size ${item.size} | Quantity ${item.quantity} | ${money(item.quantity * product.price)}`;
      get("bag-items").append(li);
    });
  }

  form.addEventListener("submit", (event) => {
    event.preventDefault();

    const size = form.querySelector('input[name="size"]:checked')?.value;
    const quantity = Number(get("quantity").value);

    showError("size-error", "");
    showError("quantity-error", "");

    if (!product.sizes.includes(size)) {
      showError("size-error", "Choose a size before adding the shirt.");
      form.querySelector('input[name="size"]').focus();
      return;
    }

    if (!Number.isInteger(quantity) || quantity < 1 || quantity > 10) {
      showError("quantity-error", "Enter a whole number between 1 and 10.");
      get("quantity").focus();
      return;
    }

    const existing = bag.find((item) => item.size === size);

    if (existing) {
      existing.quantity += quantity;
    } else {
      bag.push({ size, quantity });
    }

    renderBag();
    get("bag-status").textContent =
      `Added ${quantity} shirt(s) in size ${size}.`;
  });

  form.addEventListener("input", () => {
    showError("size-error", "");
    showError("quantity-error", "");
  });

  get("clear-bag").addEventListener("click", () => {
    bag.length = 0;
    renderBag();
    get("bag-status").textContent = "Your demo bag is empty.";
  });

  function loadOrders() {
    const saved = JSON.parse(localStorage.getItem(storageKey) || "[]");
    if (!Array.isArray(saved)) {
      throw new Error("Invalid order history");
    }
    return saved;
  }

  function renderHistory() {
    get("order-history").replaceChildren();

    try {
      const orders = loadOrders();

      get("history-status").textContent = orders.length
        ? "Your saved demo orders:"
        : "No saved demo orders found. Return to shopping.";

      orders.forEach((order) => {
        const li = document.createElement("li");
        li.textContent = `${order.reference} | Version ${order.version} | ${order.items.map((item) => `Size ${item.size}, quantity ${item.quantity}`).join("; ")} | Total: ${money(order.total)}`;
        get("order-history").append(li);
      });
    } catch {
      get("history-status").textContent =
        "Order history could not be loaded. Clear history to start again.";
    }
  }

  get("checkout-form").addEventListener("submit", (event) => {
    event.preventDefault();
    showError("checkout-error", "");

    if (!bag.length) {
      showError("checkout-error", "Add a shirt before checking out.");
      return;
    }

    if (!get("demo-name").value.trim()) {
      showError("checkout-error", "Enter a fictional customer name.");
      get("demo-name").focus();
      return;
    }

    const order = {
      reference: `EDIT-${crypto.randomUUID().toUpperCase()}`,
      version: location.pathname.endsWith("shop-b.html") ? "B" : "A",
      items: bag.map((item) => ({ ...item })),
      total: total(),
    };

    try {
      const orders = loadOrders();
      orders.unshift(order);
      localStorage.setItem(storageKey, JSON.stringify(orders));
    } catch {
      showError("checkout-error", "Unable to save the demo order.");
      return;
    }

    get("order-confirmation").textContent =
      `Demo order confirmed! Reference: ${order.reference} | Total: ${money(order.total)}`;

    bag.length = 0;
    renderBag();
    get("checkout-form").reset();
    get("bag-status").textContent = "Demo order completed.";
    renderHistory();
  });

  get("clear-history").addEventListener("click", () => {
    try {
      localStorage.removeItem(storageKey);
      get("order-confirmation").textContent = "";
      renderHistory();
    } catch {
      get("history-status").textContent = "Unable to clear order history.";
    }
  });

  get("style-choice").addEventListener("change", (event) => {
    const suggestions = {
      casual: "Casual: Pair your white T-shirt with jeans and sneakers.",
      "smart-casual":
        "Smart Casual: Pair your white T-shirt with tailored trousers and a blazer.",
    };

    get("style-suggestion").textContent =
      suggestions[event.target.value] ||
      "Select a style to explore a styling suggestion.";
  });

  get("product-price").textContent = money(product.price);

  renderBag();
  renderHistory();
})();
