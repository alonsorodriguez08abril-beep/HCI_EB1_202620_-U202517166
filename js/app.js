/* ==========================================================================
   LÓGICA INTERACTIVA IHC — MARKETPLACE CONECTA
   ========================================================================== */

let state = {
  currentView: "catalog",
  selectedProduct: PRODUCTS[0],
  activeFilter: "all",
  searchQuery: "",
  compareList: ["ps5", "laptop"],
  orders: JSON.parse(localStorage.getItem("mc_orders")) || INITIAL_ORDERS,
  lastOrder: null,
  easyRead: false,
  liteMode: false,
  isPaying: false
};

document.addEventListener("DOMContentLoaded", () => {
  restoreAutosavedCheckout();
  renderCatalog(PRODUCTS);
  loadProductDetail(PRODUCTS[0].id, false);
  updateCompareBadge();
});

/* ==========================================================================
   NAVEGACIÓN ENTRE LAS 3 PANTALLAS PRINCIPALES (Bocetos 1, 2 y 3)
   ========================================================================== */
function navigateTo(viewName) {
  state.currentView = viewName;
  document.querySelectorAll(".view-section").forEach(sec => sec.classList.add("hidden"));
  const target = document.getElementById(`view-${viewName}`);
  if (target) {
    target.classList.remove("hidden");
  }
  window.scrollTo({ top: 0, behavior: state.liteMode ? "auto" : "smooth" });
}

/* ==========================================================================
   PANTALLA 1: RENDERIZADO DEL CATÁLOGO, BÚSQUEDA TOLERANTE A ERRORES Y FILTROS
   ========================================================================== */
function getFinalTotal(product) {
  return product.taxIncluded ? product.price : (product.price + product.taxAmount);
}

function renderCatalog(list) {
  const grid = document.getElementById("productGrid");
  const statusBar = document.getElementById("searchStatusBar");

  if (!list.length) {
    grid.innerHTML = `
      <div style="grid-column: 1 / -1; background: #fff; border: 2px solid #00b4d8; border-radius: 16px; padding: 2rem; text-align: center;">
        <h3>No encontramos productos exactos con ese filtro</h3>
        <p style="margin: 0.5rem 0 1rem; color: #47627d;">Prueba limpiar los filtros o pedir ayuda al Asistente IA.</p>
        <button type="button" class="btn-outline-dark" onclick="resetCatalogFilters()">Restaurar todos los productos</button>
      </div>
    `;
    return;
  }

  if (state.searchQuery.trim() !== "" || state.activeFilter !== "all") {
    statusBar.classList.remove("hidden");
    statusBar.innerHTML = `Mostrando <strong>${list.length}</strong> producto(s) con precios transparentes y garantía verificada. <button type="button" class="link-btn" onclick="resetCatalogFilters()">Limpiar filtros</button>`;
  } else {
    statusBar.classList.add("hidden");
  }

  grid.innerHTML = list.map(prod => {
    const isCompared = state.compareList.includes(prod.id);
    const linesHtml = prod.cardLines.map(line =>
      `<li class="${line.highlight ? "highlight-aqua" : ""}">✓ ${line.text}</li>`
    ).join("");

    return `
      <article class="product-card" role="listitem">
        <div>
          <div class="card-top-badges">
            <span class="badge-verified">Vendedor Verificado</span>
            ${prod.verifiedDeal ? `<span class="badge-deal">Oferta Real</span>` : ""}
          </div>

          <div class="card-img-box" onclick="loadProductDetail('${prod.id}', true)" role="button" tabindex="0" aria-label="Ver detalles de ${prod.fullName}">
            <img src="${prod.image}" alt="${prod.fullName}" loading="lazy" />
          </div>

          <div class="card-title-row">
            <h2 class="card-title" onclick="loadProductDetail('${prod.id}', true)">${prod.shortName}</h2>
            <span class="card-price">S/ ${prod.price.toLocaleString("es-PE", { minimumFractionDigits: 2 })}</span>
          </div>

          <ul class="card-transparency-list">
            ${linesHtml}
          </ul>
        </div>

        <div class="card-actions">
          <button type="button" class="btn-card-buy" onclick="loadProductDetail('${prod.id}', true)">
            Ver y Comprar
          </button>
          <button type="button" class="btn-card-compare ${isCompared ? "selected" : ""}" onclick="toggleCompare('${prod.id}')">
            ${isCompared ? "✓ Comparando" : "+ Comparar"}
          </button>
        </div>
      </article>
    `;
  }).join("");
}

function handleSearchInput(val) {
  state.searchQuery = val;
  const clearBtn = document.getElementById("clearSearchBtn");
  const suggBox = document.getElementById("searchSuggestions");

  if (val.trim().length > 0) {
    clearBtn.classList.remove("hidden");
    const matches = filterProductsList();
    if (matches.length > 0) {
      suggBox.classList.remove("hidden");
      suggBox.innerHTML = matches.slice(0, 4).map(p => `
        <div class="suggestion-item" onclick="selectSuggestion('${p.id}')">
          <span><strong>${p.fullName}</strong> <small style="color:#47627d">(${p.freeShipping ? "Envío gratis" : "Con envío"})</small></span>
          <strong>S/ ${getFinalTotal(p).toLocaleString("es-PE", { minimumFractionDigits: 2 })} total</strong>
        </div>
      `).join("");
    } else {
      suggBox.classList.add("hidden");
    }
  } else {
    clearBtn.classList.add("hidden");
    suggBox.classList.add("hidden");
  }

  renderCatalog(filterProductsList());
}

function selectSuggestion(productId) {
  document.getElementById("searchSuggestions").classList.add("hidden");
  loadProductDetail(productId, true);
}

function clearSearch() {
  const input = document.getElementById("searchInput");
  input.value = "";
  state.searchQuery = "";
  document.getElementById("clearSearchBtn").classList.add("hidden");
  document.getElementById("searchSuggestions").classList.add("hidden");
  renderCatalog(filterProductsList());
}

function setFilter(filterKey, btnEl) {
  state.activeFilter = filterKey;
  document.querySelectorAll("#filterPills .pill").forEach(p => p.classList.remove("active"));
  if (btnEl) btnEl.classList.add("active");
  renderCatalog(filterProductsList());
}

function resetCatalogFilters() {
  state.activeFilter = "all";
  state.searchQuery = "";
  document.getElementById("searchInput").value = "";
  document.getElementById("clearSearchBtn").classList.add("hidden");
  document.getElementById("searchSuggestions").classList.add("hidden");
  document.querySelectorAll("#filterPills .pill").forEach((p, i) => {
    p.classList.toggle("active", i === 0);
  });
  renderCatalog(PRODUCTS);
}

function filterProductsList() {
  const q = state.searchQuery.trim().toLowerCase();
  return PRODUCTS.filter(p => {
    const matchesFilter =
      state.activeFilter === "all" ||
      (state.activeFilter === "free-shipping" && p.freeShipping) ||
      (state.activeFilter === "verified-deal" && p.verifiedDeal) ||
      (state.activeFilter === "budget" && getFinalTotal(p) < 500) ||
      (state.activeFilter === "tech" && p.warrantyMonths >= 12);

    if (!matchesFilter) return false;
    if (!q) return true;

    const haystack = [
      p.shortName.toLowerCase(),
      p.fullName.toLowerCase(),
      p.shortDesc.toLowerCase(),
      ...p.keywords
    ].join(" ");

    return haystack.includes(q);
  });
}

/* ==========================================================================
   PANTALLA 2: DETALLE DE PRODUCTO Y COMPRA SEGURA (Boceto 2)
   ========================================================================== */
function loadProductDetail(productId, shouldNavigate = true) {
  const product = PRODUCTS.find(p => p.id === productId) || PRODUCTS[0];
  state.selectedProduct = product;

  const finalTotal = getFinalTotal(product);

  document.getElementById("detailVerifiedBadge").textContent = `${product.seller} • ${product.sellerRating}`;
  const imgEl = document.getElementById("detailImg");
  imgEl.src = product.image;
  imgEl.alt = product.fullName;

  document.getElementById("detailStock").textContent = `● Stock real: ${product.stock} unidades`;
  document.getElementById("detailDelivery").textContent = `Entrega: ${product.deliveryEstimate}`;

  document.getElementById("detailTitle").textContent = product.fullName;
  document.getElementById("detailPrice").textContent = `S/ ${product.price.toLocaleString("es-PE", { minimumFractionDigits: 2 })}`;
  document.getElementById("detailOldPrice").textContent = `Antes: S/ ${product.oldPrice.toLocaleString("es-PE", { minimumFractionDigits: 2 })}`;
  document.getElementById("detailShortDesc").textContent = product.shortDesc;

  // Viñetas exactas del Boceto 2
  document.getElementById("detailSketchBullets").innerHTML = product.sketchBullets
    .map(b => `<li>${b}</li>`)
    .join("");

  // Tabla de desglose transparente
  document.getElementById("costBase").textContent = `S/ ${product.basePrice.toLocaleString("es-PE", { minimumFractionDigits: 2 })}`;
  document.getElementById("costTax").textContent = product.taxIncluded
    ? `S/ ${product.taxAmount.toLocaleString("es-PE", { minimumFractionDigits: 2 })} (Ya incluido)`
    : `+ S/ ${product.taxAmount.toLocaleString("es-PE", { minimumFractionDigits: 2 })} (IGV 18%)`;
  document.getElementById("costShipping").textContent = "S/ 0.00 (Envío gratis)";
  document.getElementById("costTotal").textContent = `S/ ${finalTotal.toLocaleString("es-PE", { minimumFractionDigits: 2 })}`;

  document.getElementById("payBtnText").textContent = `Confirmar y pagar S/ ${finalTotal.toLocaleString("es-PE", { minimumFractionDigits: 2 })}`;

  // Actualizar botón de comparador
  const isCompared = state.compareList.includes(product.id);
  document.getElementById("btnDetailCompare").textContent = isCompared
    ? "✓ En tu lista de comparación"
    : "+ Agregar al comparador (máx. 4)";

  // Llenar pestañas de especificaciones, garantía y opiniones verificadas
  document.getElementById("tab-specs").innerHTML = `
    <ul style="padding-left: 1.2rem; display: flex; flex-direction: column; gap: 0.35rem;">
      ${product.specs.map(s => `<li>${s}</li>`).join("")}
    </ul>
  `;
  document.getElementById("tab-warranty").innerHTML = `
    <p><strong>Cobertura:</strong> ${product.warrantyPolicy}</p>
    <p style="margin-top: 0.5rem; color: #0096c7; font-weight: 700;">✓ Devolución guiada en 3 pasos desde "Mis Pedidos" sin trámites complicados.</p>
  `;
  document.getElementById("tab-reviews").innerHTML = product.reviews.map(r => `
    <div style="margin-bottom: 0.6rem; padding-bottom: 0.6rem; border-bottom: 1px solid #ccf1f9;">
      <strong>${r.author}</strong> — ${"★".repeat(r.rating)}
      <p style="margin-top: 0.2rem;">"${r.comment}"</p>
    </div>
  `).join("");

  if (shouldNavigate) {
    navigateTo("product");
  }
}

function openCheckoutPanel() {
  const box = document.getElementById("quickCheckoutBox");
  box.scrollIntoView({ behavior: state.liteMode ? "auto" : "smooth", block: "center" });
  document.getElementById("checkoutAddress").focus();
  showToast("Revisa tu dirección y confirma tu pago único abajo.");
}

function switchDetailTab(tabKey, btnEl) {
  document.querySelectorAll(".tab-btn").forEach(b => {
    b.classList.remove("active");
    b.setAttribute("aria-selected", "false");
  });
  btnEl.classList.add("active");
  btnEl.setAttribute("aria-selected", "true");

  document.querySelectorAll(".tab-panel").forEach(p => p.classList.add("hidden"));
  document.getElementById(`tab-${tabKey}`).classList.remove("hidden");
}

/* ==========================================================================
   PROCESO DE PAGO SEGURO CON BLOQUEO ANTI-DOBLE CLIC (Boceto 2 -> Boceto 3)
   ========================================================================== */
function processSecurePayment() {
  if (state.isPaying) return; // Evita cobros duplicados si el usuario hace clic varias veces

  const name = document.getElementById("checkoutName").value.trim();
  const address = document.getElementById("checkoutAddress").value.trim();

  if (!name || !address) {
    showToast("Por favor completa tu nombre y dirección de entrega antes de pagar.");
    return;
  }

  state.isPaying = true;
  const payBtn = document.getElementById("btnConfirmPay");
  const payText = document.getElementById("payBtnText");
  const spinner = document.getElementById("payBtnSpinner");

  payBtn.disabled = true;
  payText.textContent = "Procesando pago seguro (bloqueado contra doble clic)...";
  spinner.classList.remove("hidden");

  setTimeout(() => {
    const product = state.selectedProduct;
    const totalPaid = getFinalTotal(product);
    const orderCode = `#MC-2026-${Math.floor(1000 + Math.random() * 9000)}`;

    const newOrder = {
      code: orderCode,
      productName: product.fullName,
      total: totalPaid,
      status: "Confirmado — Preparando envío",
      attentionNeeded: null,
      steps: [
        { label: "Pago único confirmado con éxito", time: "Ahora mismo", done: true },
        { label: "Validación de stock en tienda verificada", time: "En curso", done: true },
        { label: "Despacho a domicilio", time: product.deliveryEstimate, done: false },
        { label: "Entregado", time: "Pendiente", done: false }
      ]
    };

    state.lastOrder = newOrder;
    state.orders.unshift(newOrder);
    localStorage.setItem("mc_orders", JSON.stringify(state.orders));

    // Rellenar Pantalla 3 (Boceto 3)
    document.getElementById("confirmOrderCode").textContent = orderCode;
    document.getElementById("confirmProductName").textContent = product.fullName;
    document.getElementById("confirmTotalPaid").textContent = `S/ ${totalPaid.toLocaleString("es-PE", { minimumFractionDigits: 2 })}`;
    document.getElementById("confirmDeliveryDate").textContent = product.deliveryEstimate;

    // Restaurar botón
    state.isPaying = false;
    payBtn.disabled = false;
    spinner.classList.add("hidden");
    payText.textContent = `Confirmar y pagar S/ ${totalPaid.toLocaleString("es-PE", { minimumFractionDigits: 2 })}`;

    navigateTo("confirmation");
  }, state.liteMode ? 350 : 950);
}

function undoRecentPurchase() {
  if (!state.lastOrder) {
    showToast("No hay una compra reciente para deshacer.");
    return;
  }
  state.orders = state.orders.filter(o => o.code !== state.lastOrder.code);
  localStorage.setItem("mc_orders", JSON.stringify(state.orders));
  showToast(`Compra ${state.lastOrder.code} cancelada y reembolsada al 100%.`);
  state.lastOrder = null;
  navigateTo("catalog");
}

/* ==========================================================================
   COMPARADOR INTEGRADO DE PRODUCTOS (MÁXIMO 4 PRODUCTOS)
   ========================================================================== */
function toggleCompare(productId) {
  const idx = state.compareList.indexOf(productId);
  if (idx > -1) {
    state.compareList.splice(idx, 1);
    showToast("Producto retirado del comparador.");
  } else {
    if (state.compareList.length >= 4) {
      showToast("Puedes comparar hasta un máximo de 4 productos a la vez.");
      return;
    }
    state.compareList.push(productId);
    showToast("Producto agregado al comparador.");
  }
  updateCompareBadge();
  renderCatalog(filterProductsList());
}

function toggleCompareCurrent() {
  toggleCompare(state.selectedProduct.id);
  const isCompared = state.compareList.includes(state.selectedProduct.id);
  document.getElementById("btnDetailCompare").textContent = isCompared
    ? "✓ En tu lista de comparación"
    : "+ Agregar al comparador (máx. 4)";
}

function updateCompareBadge() {
  document.getElementById("compareCounterBadge").textContent = `${state.compareList.length}/4`;
}

function openComparatorModal() {
  const selected = PRODUCTS.filter(p => state.compareList.includes(p.id));
  if (selected.length === 0) {
    openModal("Comparador Integrado de Productos", `<p>Aún no has seleccionado productos para comparar. Marca <strong>"+ Comparar"</strong> en hasta 4 productos del catálogo.</p>`);
    return;
  }

  const html = `
    <p style="margin-bottom: 1rem; color: #47627d;">Compara precios finales (con impuestos y envío), garantía y tiempos de entrega sin salir de la plataforma:</p>
    <div style="overflow-x: auto;">
      <table class="compare-table">
        <thead>
          <tr>
            <th>Característica</th>
            ${selected.map(p => `<th>${p.shortName}</th>`).join("")}
          </tr>
        </thead>
        <tbody>
          <tr>
            <td><strong>Precio Total Final</strong></td>
            ${selected.map(p => `<td><strong>S/ ${getFinalTotal(p).toLocaleString("es-PE", { minimumFractionDigits: 2 })}</strong></td>`).join("")}
          </tr>
          <tr>
            <td><strong>Impuestos</strong></td>
            ${selected.map(p => `<td>${p.taxIncluded ? "Ya incluido" : `+ S/ ${p.taxAmount.toFixed(2)} IGV`}</td>`).join("")}
          </tr>
          <tr>
            <td><strong>Envío</strong></td>
            ${selected.map(p => `<td style="color:#0096c7;font-weight:700;">Envío gratis</td>`).join("")}
          </tr>
          <tr>
            <td><strong>Garantía</strong></td>
            ${selected.map(p => `<td>${p.warrantyMonths} meses</td>`).join("")}
          </tr>
          <tr>
            <td><strong>Entrega estimada</strong></td>
            ${selected.map(p => `<td>${p.deliveryEstimate}</td>`).join("")}
          </tr>
          <tr>
            <td><strong>Vendedor</strong></td>
            ${selected.map(p => `<td>${p.sellerRating}</td>`).join("")}
          </tr>
          <tr>
            <td><strong>Acción</strong></td>
            ${selected.map(p => `<td><button type="button" class="btn-dark-sm" onclick="closeModal(); loadProductDetail('${p.id}', true);">Elegir</button></td>`).join("")}
          </tr>
        </tbody>
      </table>
    </div>
  `;
  openModal("Comparador Integrado (Máx. 4 productos)", html);
}

/* ==========================================================================
   SEGUIMIENTO DE PEDIDOS EN TIEMPO REAL Y FLUJO GUIADO DE DEVOLUCIONES
   ========================================================================== */
function openOrdersModal() {
  const html = `
    <div style="display: flex; flex-direction: column; gap: 1.25rem;">
      ${state.orders.map((ord, index) => `
        <div style="border: 2px solid #99e2f2; border-radius: 14px; padding: 1rem; background: #f8fcfd;">
          <div style="display:flex; justify-content:space-between; flex-wrap:wrap; gap:0.5rem; margin-bottom:0.5rem;">
            <strong>Pedido ${ord.code} — ${ord.productName}</strong>
            <span class="tag-aqua">Total: S/ ${ord.total.toLocaleString("es-PE", { minimumFractionDigits: 2 })}</span>
          </div>
          <p style="font-weight:700; color:#0a2540; margin-bottom:0.65rem;">Estado: ${ord.status}</p>
          ${ord.attentionNeeded ? `
            <div style="background:#e6f8fc; border-left:4px solid #00b4d8; padding:0.6rem 0.85rem; margin-bottom:0.75rem; border-radius:8px; display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:0.5rem;">
              <span>⚠️ Atención oportuna: <strong>${ord.attentionNeeded}</strong></span>
              <button type="button" class="btn-dark-sm" onclick="confirmDeliveryNote(${index})">Confirmar ahora</button>
            </div>
          ` : ""}
          <div>
            ${ord.steps.map(st => `
              <div class="timeline-step">
                <strong>${st.done ? "✓" : "○"} ${st.label}</strong>
                <div style="font-size:0.84rem; color:#47627d;">${st.time}</div>
              </div>
            `).join("")}
          </div>
          <div style="margin-top:0.65rem; display:flex; gap:0.6rem; flex-wrap:wrap;">
            <button type="button" class="btn-outline-dark" onclick="startGuidedReturn('${ord.code}', '${ord.productName}')">
              Solicitar devolución o reembolso guiado
            </button>
          </div>
        </div>
      `).join("")}
    </div>
  `;
  openModal("Panel Centralizado de Seguimiento y Devoluciones", html);
}

function confirmDeliveryNote(orderIndex) {
  state.orders[orderIndex].attentionNeeded = null;
  localStorage.setItem("mc_orders", JSON.stringify(state.orders));
  showToast("Instrucción de entrega confirmada al repartidor.");
  openOrdersModal();
}

function startGuidedReturn(orderCode, productName) {
  const html = `
    <div style="display:flex; flex-direction:column; gap:0.9rem;">
      <span class="tag-aqua">Devolución Autónoma en 3 Pasos</span>
      <h3>Devolución para ${productName} (${orderCode})</h3>
      <div class="field-group">
        <label for="returnReason">1. Selecciona el motivo en lenguaje sencillo:</label>
        <select id="returnReason">
          <option>Recibí un producto diferente al que pedí</option>
          <option>El producto tiene una falla o daño de fábrica</option>
          <option>Me arrepentí de la compra (dentro de los 30 días)</option>
        </select>
      </div>
      <div class="field-group">
        <label for="returnMethod">2. ¿Cómo prefieres devolverlo?</label>
        <select id="returnMethod">
          <option>Recojo gratuito en mi domicilio mañana</option>
          <option>Entrega en punto cercano sin costo</option>
        </select>
      </div>
      <p style="background:#e6f8fc; padding:0.75rem; border-radius:10px; font-size:0.9rem;">
        <strong>3. Reembolso garantizado:</strong> Tu dinero se devolverá íntegro a tu método de pago original apenas el repartidor escanee el paquete.
      </p>
      <button type="button" class="btn-confirm-pay" onclick="submitReturnRequest('${orderCode}')">
        Generar etiqueta gratuita de devolución
      </button>
    </div>
  `;
  openModal("Flujo Guiado de Devoluciones", html);
}

function submitReturnRequest(orderCode) {
  closeModal();
  showToast(`Devolución registrada para ${orderCode}. Recojo gratuito programado.`);
}

/* ==========================================================================
   PORTAL PARA EMPRENDEDORES Y PEQUEÑOS COMERCIANTES (Segmento 5)
   ========================================================================== */
function openSellerModal() {
  const html = `
    <div style="display:flex; flex-direction:column; gap:1.15rem;">
      <div style="background:#e6f8fc; border-radius:12px; padding:1rem;">
        <h3>Asistente de Incorporación para Emprendedores</h3>
        <p style="font-size:0.92rem; margin-top:0.25rem;">Publica tus productos en 3 pasos claros, sin comisiones ocultas y con tablero en tiempo real.</p>
      </div>

      <div style="display:grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap:0.75rem;">
        <div style="border:1.5px solid #99e2f2; border-radius:12px; padding:0.85rem;">
          <strong>1. Requisitos simples</strong>
          <p style="font-size:0.86rem; color:#47627d;">DNI o RUC activo + cuenta bancaria o billetera digital para recibir tus pagos en 24 h.</p>
        </div>
        <div style="border:1.5px solid #99e2f2; border-radius:12px; padding:0.85rem;">
          <strong>2. Tablero operativo en vivo</strong>
          <p style="font-size:0.86rem; color:#47627d;">Alertas inmediatas de pedidos nuevos y control automático de stock para cuidar tu reputación.</p>
        </div>
        <div style="border:1.5px solid #99e2f2; border-radius:12px; padding:0.85rem;">
          <strong>3. Reputación verificada</strong>
          <p style="font-size:0.86rem; color:#47627d;">Solo compradores reales pueden calificar tus productos, evitando reseñas falsas.</p>
        </div>
      </div>

      <form onsubmit="publishDemoProduct(event)" style="border-top:1.5px solid #ccf1f9; padding-top:1rem; display:flex; flex-direction:column; gap:0.75rem;">
        <h4>Publicar producto rápido en el catálogo (Simulador Emprendedor)</h4>
        <div class="checkout-grid-fields">
          <div class="field-group">
            <label for="sellerProdName">Nombre del producto</label>
            <input type="text" id="sellerProdName" placeholder="Ej. Lámpara LED de Escritorio" required />
          </div>
          <div class="field-group">
            <label for="sellerProdPrice">Precio final con impuestos (S/)</label>
            <input type="number" id="sellerProdPrice" min="10" step="1" value="89" required />
          </div>
          <div class="field-group">
            <label for="sellerProdWarranty">Garantía (meses)</label>
            <input type="number" id="sellerProdWarranty" min="1" max="36" value="12" required />
          </div>
        </div>
        <button type="submit" class="btn-confirm-pay">Publicar en Marketplace Conecta</button>
      </form>
    </div>
  `;
  openModal("Portal Emprendedores y Pequeños Comerciantes", html);
}

function publishDemoProduct(e) {
  e.preventDefault();
  const name = document.getElementById("sellerProdName").value.trim();
  const price = parseFloat(document.getElementById("sellerProdPrice").value) || 89;
  const warranty = parseInt(document.getElementById("sellerProdWarranty").value, 10) || 12;

  const newProd = {
    id: `custom-${Date.now()}`,
    shortName: name,
    fullName: name,
    price: price,
    oldPrice: Math.round(price * 1.2),
    basePrice: +(price / 1.18).toFixed(2),
    taxAmount: +(price - price / 1.18).toFixed(2),
    taxIncluded: true,
    shippingCost: 0,
    freeShipping: true,
    warrantyMonths: warranty,
    verifiedDeal: true,
    category: price < 500 ? "budget" : "tech",
    stock: 10,
    deliveryEstimate: "Mañana",
    seller: "Tu Emprendimiento Verificado",
    sellerRating: "5.0 ★ (Nuevo Vendedor Verificado)",
    image: "assets/img/logo-mc.svg",
    shortDesc: "Producto publicado por emprendedor local con precio transparente",
    cardLines: [
      { text: "Ya incluye impuesto (IGV)", highlight: false },
      { text: "Envío gratis", highlight: true },
      { text: `+ Garantía ${warranty} meses`, highlight: false }
    ],
    sketchBullets: ["Ya incluye impuesto", "Envío gratis"],
    specs: ["Producto nuevo con garantía directa del emprendedor", "Precio total sin cargos ocultos"],
    warrantyPolicy: `Garantía directa de ${warranty} meses y devolución gratuita en 30 días.`,
    reviews: [{ author: "Marketplace Conecta", rating: 5, comment: "Vendedor verificado con identidad validada." }],
    keywords: [name.toLowerCase(), "emprendedor", "nuevo"]
  };

  PRODUCTS.unshift(newProd);
  renderCatalog(PRODUCTS);
  closeModal();
  navigateTo("catalog");
  showToast(`¡"${name}" ya está publicado en el catálogo!`);
}

/* ==========================================================================
   PRIVACIDAD Y TRANSPARENCIA DE DATOS
   ========================================================================== */
function openPrivacyModal() {
  const html = `
    <div style="display:flex; flex-direction:column; gap:0.85rem;">
      <p>En <strong>Marketplace Conecta</strong> tú decides qué datos compartes y cómo se utilizan:</p>
      <ul style="padding-left:1.25rem; display:flex; flex-direction:column; gap:0.45rem;">
        <li><strong>Cifrado extremo a extremo:</strong> Tu dirección y datos bancarios nunca se muestran completos a los vendedores.</li>
        <li><strong>Cero venta de datos:</strong> No compartimos tu historial con redes sociales ni terceros.</li>
        <li><strong>Control total:</strong> Puedes editar o borrar tus datos guardados en este navegador con un solo clic.</li>
      </ul>
      <button type="button" class="btn-outline-dark" onclick="clearSavedPersonalData()">
        Borrar mis datos precargados del navegador
      </button>
    </div>
  `;
  openModal("Transparencia y Protección de tus Datos", html);
}

function clearSavedPersonalData() {
  localStorage.removeItem("mc_checkout_autosave");
  document.getElementById("checkoutName").value = "";
  document.getElementById("checkoutAddress").value = "";
  closeModal();
  showToast("Tus datos personales guardados han sido eliminados.");
}

/* ==========================================================================
   ASISTENTE IA INTERACTIVO CON CONTROL DEL USUARIO
   ========================================================================== */
function submitAIForm(e) {
  e.preventDefault();
  const input = document.getElementById("aiUserInput");
  const text = input.value.trim();
  if (!text) return;
  input.value = "";
  askAI(text);
}

function askAI(question) {
  const chat = document.getElementById("aiChatMessages");
  chat.innerHTML += `<div class="ai-msg user">${question}</div>`;

  const q = question.toLowerCase();
  let reply = "";

  if (q.includes("comparar")) {
    reply = `He preparado la comparación entre <strong>PlayStation 5 (S/ 3,000.00)</strong> y <strong>Laptop Estudio Pro (S/ 2,450.00)</strong>. Ambas incluyen IGV y envío gratis. <br><button type="button" class="btn-dark-sm" style="margin-top:0.5rem;" onclick="closeAllDrawers(); openComparatorModal();">Abrir tabla comparativa</button>`;
  } else if (q.includes("500") || q.includes("presupuesto") || q.includes("ofertas")) {
    reply = `Encontré <strong>4 productos verificados por menos de S/ 500</strong> (Aire acondicionado, Audífonos ANC, Cafetera y Mochila Antirrobo). <br><button type="button" class="btn-dark-sm" style="margin-top:0.5rem;" onclick="closeAllDrawers(); setFilter('budget', document.querySelector('[data-filter=budget]'));">Aplicar filtro en catálogo</button>`;
  } else if (q.includes("vender") || q.includes("emprendedor")) {
    reply = `¡Qué gran iniciativa! Puedes empezar a vender solo con tu DNI o RUC y ver tus pedidos en tiempo real. <br><button type="button" class="btn-dark-sm" style="margin-top:0.5rem;" onclick="closeAllDrawers(); openSellerModal();">Abrir guía para emprendedores</button>`;
  } else if (q.includes("devoluc")) {
    reply = `Todas tus compras tienen <strong>30 días de devolución gratuita</strong>. Puedes iniciar el recojo a domicilio en 3 pasos desde <em>Mis Pedidos</em>. <br><button type="button" class="btn-dark-sm" style="margin-top:0.5rem;" onclick="closeAllDrawers(); openOrdersModal();">Ir a Mis Pedidos</button>`;
  } else {
    reply = `Te recomiendo revisar las opciones con etiqueta <strong>"Oferta Real"</strong> y <strong>"Envío gratis"</strong> en el catálogo. Recuerda que siempre puedes revisar el desglose total antes de pagar.`;
  }

  setTimeout(() => {
    chat.innerHTML += `<div class="ai-msg bot">${reply}</div>`;
    chat.scrollTop = chat.scrollHeight;
  }, 220);
}

/* ==========================================================================
   ACCESIBILIDAD, SEGMENTOS DE USUARIO Y PERSISTENCIA ANTE CORTES DE RED
   ========================================================================== */
function toggleEasyReadMode(forceVal) {
  state.easyRead = typeof forceVal === "boolean" ? forceVal : !state.easyRead;
  document.body.classList.toggle("easy-read", state.easyRead);
  document.getElementById("chkEasyRead").checked = state.easyRead;
  document.getElementById("easyReadToggleLabel").textContent = state.easyRead
    ? "Desactivar Lectura Fácil"
    : "Activar Lectura Fácil (Adulto Mayor)";
  showToast(state.easyRead ? "Modo Lectura Fácil activado: textos y botones ampliados." : "Tamaño de lectura estándar restaurado.");
}

function toggleLiteMode(forceVal) {
  state.liteMode = typeof forceVal === "boolean" ? forceVal : !state.liteMode;
  document.body.classList.toggle("lite-mode", state.liteMode);
  document.getElementById("chkLiteMode").checked = state.liteMode;
  document.getElementById("promoGuideBanner").classList.toggle("hidden", state.liteMode);
  document.getElementById("offlineBanner").classList.toggle("hidden", !state.liteMode);
}

function applyUserSegment(seg) {
  const helper = document.getElementById("segmentHelperText");
  if (seg === "frecuente") {
    helper.textContent = "Priorizando seguimiento en tiempo real y comparador rápido.";
    openOrdersModal();
  } else if (seg === "ocasional") {
    helper.textContent = "Mostrando lenguaje sencillo, sin tecnicismos y con desglose visible.";
    toggleEasyReadMode(true);
  } else if (seg === "estudiante") {
    helper.textContent = "Filtrando ofertas reales verificadas y productos por debajo de S/ 500.";
    setFilter("budget", document.querySelector('[data-filter="budget"]'));
  } else if (seg === "profesional") {
    helper.textContent = "Modo compra rápida activado con datos precargados seguros.";
    navigateTo("product");
  } else if (seg === "emprendedor") {
    helper.textContent = "Abriendo asistente de incorporación y tablero comercial.";
    openSellerModal();
  } else {
    helper.textContent = "Mostrando experiencia equilibrada con desglose transparente y asistencia opcional.";
    resetCatalogFilters();
  }
  closeAllDrawers();
}

function autosaveCheckout() {
  const payload = {
    name: document.getElementById("checkoutName").value,
    address: document.getElementById("checkoutAddress").value,
    payment: document.getElementById("checkoutPayment").value
  };
  localStorage.setItem("mc_checkout_autosave", JSON.stringify(payload));
}

function restoreAutosavedCheckout() {
  try {
    const saved = JSON.parse(localStorage.getItem("mc_checkout_autosave"));
    if (saved) {
      if (saved.name) document.getElementById("checkoutName").value = saved.name;
      if (saved.address) document.getElementById("checkoutAddress").value = saved.address;
      if (saved.payment) document.getElementById("checkoutPayment").value = saved.payment;
    }
  } catch (e) {}
}

/* ==========================================================================
   UTILIDADES DE DRAWERS, MODALES Y NOTIFICACIONES
   ========================================================================== */
function toggleDrawer(drawerId) {
  const drawer = document.getElementById(drawerId);
  const isHidden = drawer.classList.contains("hidden");
  closeAllDrawers();
  if (isHidden) {
    drawer.classList.remove("hidden");
    document.getElementById("drawerBackdrop").classList.remove("hidden");
  }
}

function closeAllDrawers() {
  document.querySelectorAll(".side-drawer").forEach(d => d.classList.add("hidden"));
  document.getElementById("drawerBackdrop").classList.add("hidden");
}

function openModal(title, htmlContent) {
  document.getElementById("modalTitle").textContent = title;
  document.getElementById("modalContent").innerHTML = htmlContent;
  document.getElementById("modalOverlay").classList.remove("hidden");
}

function closeModal() {
  document.getElementById("modalOverlay").classList.add("hidden");
}

let toastTimer = null;
function showToast(msg) {
  const toast = document.getElementById("toastNotification");
  toast.textContent = msg;
  toast.classList.remove("hidden");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.add("hidden"), 3400);
}
