const ordersGrid = document.getElementById('ordersGrid');
const ordersCount = document.getElementById('ordersCount');
const searchInput = document.getElementById('searchInput');
const cancelOrderModal = document.getElementById('cancelOrderModal');
const cancelReasonList = document.getElementById('cancelReasonList');
const customCancelReasonWrap = document.getElementById('customCancelReasonWrap');
const customCancelReason = document.getElementById('customCancelReason');
const confirmCancelBtn = document.getElementById('confirmCancelBtn');
let activeFilter = 'All';
let selectedOrderId = null;

function getStoredOrders() {
  return JSON.parse(localStorage.getItem('wayne_co_orders') || '[]');
}

function canCancelOrder(order) {
  const status = normalizeStatus(order.status);
  return status === 'Active' || status === 'Processing';
}

function normalizeStatus(status) {
  const text = String(status || '').toLowerCase();
  if (text.includes('deliv')) return 'Delivered';
  if (text.includes('cancel')) return 'Cancelled';
  if (text.includes('return')) return 'Returned';
  if (text.includes('refund')) return 'Refunded';
  return 'Active';
}

function getFilteredOrders() {
  const orders = getStoredOrders();
  const term = (searchInput?.value || '').toLowerCase().trim();
  return orders.filter(order => {
    const status = normalizeStatus(order.status);
    const matchesFilter = activeFilter === 'All' || (activeFilter === 'Active' ? status === 'Active' : status === activeFilter);
    if (!matchesFilter) return false;
    const haystack = `${order.orderNumber || ''} ${order.items?.map(item => item.name).join(' ') || ''} ${order.purchaseDate || ''} ${order.createdAt || ''}`.toLowerCase();
    return !term || haystack.includes(term);
  });
}

function renderOrders() {
  const orders = getStoredOrders();
  const filtered = getFilteredOrders();
  ordersCount.textContent = filtered.length ? `${filtered.length} order${filtered.length === 1 ? '' : 's'} shown` : 'No orders match your filters';

  if (!filtered.length) {
    ordersGrid.innerHTML = '<p class="rounded-2xl border border-stone-200 bg-stone-50 p-6 text-sm text-stone-500">No orders found. Complete a purchase from the store to see your order history here.</p>';
    return;
  }

  ordersGrid.innerHTML = filtered.map(order => {
    const status = normalizeStatus(order.status);
    const progress = order.progress || ['Order Placed', 'Payment Confirmed', 'Processing', 'Packed', 'Shipped'];
    return `
      <article class="rounded-3xl border border-stone-200 bg-stone-50 p-5 shadow-sm">
        <div class="flex items-start justify-between gap-4">
          <div>
            <p class="text-[10px] uppercase tracking-[0.35em] text-amber-600">${order.orderNumber || `WCO-${order.id}`}</p>
            <h3 class="mt-1 font-serif text-xl text-stone-900">${(order.items && order.items[0]?.name) || 'Boutique Item'}</h3>
            <p class="mt-1 text-xs text-stone-500">Purchased ${order.purchaseDate || 'recently'}</p>
          </div>
          <span class="rounded-full bg-emerald-100 px-3 py-1 text-[10px] uppercase tracking-[0.25em] text-emerald-700">${status}</span>
        </div>
        <div class="mt-4 flex gap-4">
          <img src="${(order.items && order.items[0]?.image) || 'https://placehold.co/200x200/f5f5f4/44403c?text=Order'}" class="h-20 w-20 rounded-2xl object-cover" alt="${(order.items && order.items[0]?.name) || 'Order item'}" />
          <div class="grid gap-1 text-xs text-stone-600">
            <p><strong class="text-stone-900">Qty:</strong> ${order.itemCount || (order.items || []).reduce((sum, item) => sum + (item.quantity || 0), 0)}</p>
            <p><strong class="text-stone-900">Total:</strong> ₱${(order.total || 0).toLocaleString('en-US', { minimumFractionDigits: 2 })}</p>
            <p><strong class="text-stone-900">Payment:</strong> ${order.paymentMethod || 'Card'}</p>
            <p><strong class="text-stone-900">Status:</strong> ${order.paymentStatus || 'Paid'}</p>
            <p><strong class="text-stone-900">Carrier:</strong> ${order.driver || 'Atlas Courier'}</p>
            <p><strong class="text-stone-900">Tracking:</strong> ${order.tracking || '—'}</p>
          </div>
        </div>
        <div class="mt-4 rounded-2xl border border-stone-200 bg-white p-3">
          <p class="text-[10px] uppercase tracking-[0.25em] text-stone-500">Tracking progress</p>
          <div class="mt-3 flex flex-wrap gap-2">${progress.map((step, index) => `<span class="rounded-full border border-stone-200 px-2.5 py-1 text-[10px] uppercase tracking-[0.25em] ${index < progress.length - 1 ? 'bg-emerald-50 text-emerald-700' : 'bg-stone-900 text-white'}">${step}</span>`).join('')}</div>
        </div>
        ${canCancelOrder(order) ? `<button type="button" onclick="openCancelOrderModal(${order.id})" class="mt-4 w-full rounded-full border border-amber-200 bg-amber-50 px-4 py-2 text-[10px] uppercase tracking-[0.35em] text-amber-800 hover:bg-amber-100">Cancel Order</button>` : `<p class="mt-4 text-[10px] uppercase tracking-[0.35em] text-stone-400">Cancellation unavailable for this status</p>`}
      </article>
    `;
  }).join('');
}

function openCancelOrderModal(orderId) {
  selectedOrderId = orderId;
  if (cancelOrderModal) cancelOrderModal.classList.remove('hidden');
  if (cancelOrderModal) cancelOrderModal.classList.add('flex');
  if (customCancelReasonWrap) customCancelReasonWrap.classList.add('hidden');
  if (customCancelReason) customCancelReason.value = '';
  document.querySelectorAll('input[name="cancelReason"]').forEach(input => input.checked = false);
}

function closeCancelOrderModal() {
  if (cancelOrderModal) cancelOrderModal.classList.add('hidden');
  if (cancelOrderModal) cancelOrderModal.classList.remove('flex');
}

function confirmCancelOrder() {
  const orders = getStoredOrders();
  const order = orders.find(item => item.id === selectedOrderId);
  if (!order) return;

  const selectedReason = document.querySelector('input[name="cancelReason"]:checked')?.value;
  const customReason = customCancelReason?.value.trim();
  const reason = selectedReason === 'Other' ? customReason || 'Other' : selectedReason;

  if (!reason) {
    window.alert('Please select or enter a cancellation reason.');
    return;
  }

  if (!window.confirm('Are you sure you want to cancel this order?')) return;

  order.status = 'Cancelled';
  order.paymentStatus = 'Cancelled';
  order.cancelledAt = new Date().toISOString();
  order.cancellationReason = reason;
  localStorage.setItem('wayne_co_orders', JSON.stringify(orders));
  closeCancelOrderModal();
  renderOrders();
  window.alert('Order cancellation completed successfully.');
}

function updateFilter(filter) {
  activeFilter = filter;
  document.querySelectorAll('.filter-btn').forEach(button => {
    button.className = button.id === `status${filter}` ? 'filter-btn rounded-full border border-stone-300 bg-stone-900 px-3 py-2 text-[10px] uppercase tracking-[0.25em] text-white' : 'filter-btn rounded-full border border-stone-300 bg-white px-3 py-2 text-[10px] uppercase tracking-[0.25em] text-stone-700';
  });
  renderOrders();
}

searchInput?.addEventListener('input', renderOrders);
window.openCancelOrderModal = openCancelOrderModal;
window.closeCancelOrderModal = closeCancelOrderModal;
document.getElementById('closeCancelModalBtn')?.addEventListener('click', closeCancelOrderModal);
document.getElementById('dismissCancelModalBtn')?.addEventListener('click', closeCancelOrderModal);
confirmCancelBtn?.addEventListener('click', confirmCancelOrder);

cancelReasonList?.addEventListener('change', (event) => {
  const isOther = event.target?.value === 'Other';
  if (customCancelReasonWrap) customCancelReasonWrap.classList.toggle('hidden', !isOther);
});

document.getElementById('statusAll')?.addEventListener('click', () => updateFilter('All'));
document.getElementById('statusActive')?.addEventListener('click', () => updateFilter('Active'));
document.getElementById('statusDelivered')?.addEventListener('click', () => updateFilter('Delivered'));
document.getElementById('statusCancelled')?.addEventListener('click', () => updateFilter('Cancelled'));
document.getElementById('statusReturned')?.addEventListener('click', () => updateFilter('Returned'));
document.getElementById('statusRefunded')?.addEventListener('click', () => updateFilter('Refunded'));

renderOrders();
