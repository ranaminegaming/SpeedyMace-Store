
function getProduct() {
  const id = localStorage.getItem("sm_product");
  return PRODUCTS.find(p => p.id === id);
}

function escapeHTML(value) {
  return String(value).replace(/[&<>"']/g, char => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;"
  })[char]);
}

function showSummary(elementId) {
  const product = getProduct();
  const box = document.getElementById(elementId);
  if (!box) return;

  if (!product) {
    box.innerHTML = '<p>No product selected. <a href="store.html">Go to store</a></p>';
    return;
  }

  box.innerHTML = `
    <p><strong>Product:</strong> ${escapeHTML(product.name)}</p>
    <p><strong>Price:</strong> ${formatPrice(product.price)}</p>
  `;
}

function renderProducts(category, elementId) {
  const container = document.getElementById(elementId);
  if (!container) return;

  const items = PRODUCTS.filter(p => p.category === category);

  container.innerHTML = items.map(p => `
    <article class="product-card">
      <div class="product-icon">${category === "crate" ? "🔑" : "👑"}</div>
      <h3>${escapeHTML(p.name)}</h3>
      <p class="price">${formatPrice(p.price)}</p>
      <button class="btn full" data-buy="${escapeHTML(p.id)}">BUY NOW</button>
    </article>
  `).join("");

  container.querySelectorAll("[data-buy]").forEach(button => {
    button.addEventListener("click", () => {
      localStorage.setItem("sm_product", button.dataset.buy);
      window.location.href = "details.html";
    });
  });
}

// STORE PAGE
renderProducts("crate", "crate-products");
renderProducts("rank", "rank-products");

// DETAILS PAGE
showSummary("selected-product");

const detailsForm = document.getElementById("details-form");

if (detailsForm) {
  detailsForm.addEventListener("submit", event => {
    event.preventDefault();

    if (!getProduct()) {
      alert("Please select a product first.");
      window.location.href = "store.html";
      return;
    }

    const username = document.getElementById("username").value.trim();
    const edition = document.getElementById("edition").value;

    if (!username || !edition) {
      alert("Please complete all details.");
      return;
    }

    localStorage.setItem("sm_username", username);
    localStorage.setItem("sm_edition", edition);
    window.location.href = "payment.html";
  });
}

// PAYMENT PAGE
showSummary("payment-summary");

const paymentForm = document.getElementById("payment-form");

if (paymentForm) {
  paymentForm.addEventListener("submit", async event => {
    event.preventDefault();

    const product = getProduct();
    const method = document.querySelector('input[name="method"]:checked');
    const transactionId = document.getElementById("transaction-id").value.trim();
    const proof = document.getElementById("proof").files[0];
    const button = paymentForm.querySelector('button[type="submit"]');

    if (!product) {
      alert("Please select a product first.");
      window.location.href = "store.html";
      return;
    }

    if (!method || !transactionId || !proof) {
      alert("Please complete all payment fields.");
      return;
    }

    if (!["image/png", "image/jpeg", "image/webp"].includes(proof.type)) {
      alert("Please upload a PNG, JPG or WEBP image.");
      return;
    }

    if (proof.size > 5 * 1024 * 1024) {
      alert("Screenshot must be smaller than 5 MB.");
      return;
    }

    const config = window.SPEEDYMACE_CONFIG;

    if (!config || !config.orderFunctionUrl || !config.publishableKey) {
      alert("Store configuration is missing.");
      return;
    }

    const formData = new FormData();
    formData.append("productId", product.id);
    formData.append("username", localStorage.getItem("sm_username") || "");
    formData.append("edition", localStorage.getItem("sm_edition") || "");
    formData.append("method", method.value);
    formData.append("transactionId", transactionId);
    formData.append("proof", proof);

    button.disabled = true;
    button.textContent = "SUBMITTING...";

    try {
      const response = await fetch(config.orderFunctionUrl, {
        method: "POST",
        headers: {
          apikey: config.publishableKey
        },
        body: formData
      });

      const result = await response.json().catch(() => ({}));

      if (!response.ok || !result.success) {
        throw new Error(result.error || result.message || "Order submission failed.");
      }

      const order = {
        orderId: result.orderNumber,
        product: product.name,
        price: product.price,
        username: localStorage.getItem("sm_username"),
        edition: localStorage.getItem("sm_edition"),
        paymentMethod: method.value,
        transactionId: transactionId,
        paymentStatus: "Pending Verification",
        createdAt: new Date().toISOString()
      };

      localStorage.setItem("sm_last_order", JSON.stringify(order));
      window.location.href = "success.html";

    } catch (error) {
      alert("Order could not be submitted: " + error.message);
      button.disabled = false;
      button.textContent = "SUBMIT ORDER";
    }
  });
}

// SUCCESS PAGE
const successBox = document.getElementById("success-details");

if (successBox) {
  const order = JSON.parse(localStorage.getItem("sm_last_order") || "null");

  if (!order) {
    successBox.innerHTML = '<p>No order found. <a href="store.html">Start shopping</a></p>';
  } else {
    successBox.innerHTML = `
      <p><strong>Order ID:</strong> ${escapeHTML(order.orderId)}</p>
      <p><strong>Product:</strong> ${escapeHTML(order.product)}</p>
      <p><strong>Price:</strong> ${formatPrice(order.price)}</p>
      <p><strong>Minecraft Name:</strong> ${escapeHTML(order.username || "")}</p>
      <p><strong>Edition:</strong> ${escapeHTML(order.edition || "")}</p>
      <p><strong>Payment:</strong> ${escapeHTML(order.paymentMethod)}</p>
      <p><strong>Transaction ID:</strong> ${escapeHTML(order.transactionId)}</p>
      <p><strong>Status:</strong> Pending Verification</p>
    `;
  }
}
