const ORDERS = [
  {
    id: "OC-001",
    type: "compra",
    product: "Soja",
    quantity: 500,
    unitPrice: 350,
    totalPrice: 175000,
    status: "abierta",
    createdAt: "2026-02-01",
  },
  {
    id: "OV-001",
    type: "venta",
    product: "Trigo",
    quantity: 300,
    unitPrice: 280,
    totalPrice: 84000,
    status: "parcial",
    createdAt: "2026-01-28",
  },
  {
    id: "OC-002",
    type: "compra",
    product: "Maíz",
    quantity: 1000,
    unitPrice: 200,
    totalPrice: 200000,
    status: "completada",
    createdAt: "2026-01-20",
  },
  {
    id: "OV-002",
    type: "venta",
    product: "Girasol",
    quantity: 250,
    unitPrice: 420,
    totalPrice: 105000,
    status: "abierta",
    createdAt: "2026-02-04",
  },
  {
    id: "OC-003",
    type: "compra",
    product: "Cebada",
    quantity: 150,
    unitPrice: 260,
    totalPrice: 39000,
    status: "cancelada",
    createdAt: "2026-01-15",
  },
];

let currentFilter = "todas";

function formatCurrency(value) {
  return new Intl.NumberFormat("es-AR", {
    style: "currency",
    currency: "USD",
  }).format(value);
}

function computeStats(orders) {
  const open = orders.filter((o) => o.status === "abierta").length;
  const completed = orders.filter((o) => o.status === "completada").length;
  const totalVolume = orders.reduce((sum, o) => sum + o.quantity, 0);
  const totalValue = orders.reduce((sum, o) => sum + o.totalPrice, 0);
  return { open, completed, totalVolume, totalValue };
}

function renderStats() {
  const stats = computeStats(ORDERS);
  const grid = document.getElementById("stats-grid");
  grid.innerHTML = `
    <div class="stat-card">
      <h3>Órdenes Abiertas</h3>
      <div class="value">${stats.open}</div>
    </div>
    <div class="stat-card">
      <h3>Órdenes Completadas</h3>
      <div class="value">${stats.completed}</div>
    </div>
    <div class="stat-card">
      <h3>Volumen Total</h3>
      <div class="value">${stats.totalVolume.toLocaleString("es-AR")} tn</div>
    </div>
    <div class="stat-card">
      <h3>Valor Total</h3>
      <div class="value">${formatCurrency(stats.totalValue)}</div>
    </div>
  `;
}

function renderFilters() {
  const container = document.getElementById("filters");
  const filters = [
    { key: "todas", label: "Todas" },
    { key: "compra", label: "Compra" },
    { key: "venta", label: "Venta" },
  ];

  container.innerHTML = filters
    .map(
      (f) =>
        `<button class="filter-btn ${currentFilter === f.key ? "active" : ""}" data-filter="${f.key}">${f.label}</button>`
    )
    .join("");

  container.querySelectorAll(".filter-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      currentFilter = btn.dataset.filter;
      renderFilters();
      renderOrders();
    });
  });
}

function renderOrders() {
  const filtered =
    currentFilter === "todas"
      ? ORDERS
      : ORDERS.filter((o) => o.type === currentFilter);

  const content = document.getElementById("orders-content");

  if (filtered.length === 0) {
    content.innerHTML = `<div class="empty-state"><p>No hay órdenes para mostrar.</p></div>`;
    return;
  }

  const rows = filtered
    .map(
      (order) => `
    <tr>
      <td>${order.id}</td>
      <td><span class="badge badge-${order.type}">${order.type}</span></td>
      <td>${order.product}</td>
      <td>${order.quantity.toLocaleString("es-AR")} tn</td>
      <td>${formatCurrency(order.unitPrice)}</td>
      <td>${formatCurrency(order.totalPrice)}</td>
      <td><span class="badge badge-${order.status}">${order.status}</span></td>
      <td>${order.createdAt}</td>
    </tr>
  `
    )
    .join("");

  content.innerHTML = `
    <table class="orders-table">
      <thead>
        <tr>
          <th>ID</th>
          <th>Tipo</th>
          <th>Producto</th>
          <th>Cantidad</th>
          <th>Precio Unit.</th>
          <th>Total</th>
          <th>Estado</th>
          <th>Fecha</th>
        </tr>
      </thead>
      <tbody>${rows}</tbody>
    </table>
  `;
}

document.addEventListener("DOMContentLoaded", () => {
  renderStats();
  renderFilters();
  renderOrders();
});
