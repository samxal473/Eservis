import {
  createDefaultState,
  createOrder,
  getCurrentOperator,
  loginOperator,
  logoutOperator,
  replyToMessage,
  updateCallStatus,
  updateOperatorStatus,
} from './operatorPanel.js';

const storageKey = 'eservis.operatorPanel.state';

let state = loadState();

const elements = {
  loginView: document.querySelector('#login-view'),
  dashboardView: document.querySelector('#dashboard-view'),
  loginForm: document.querySelector('#login-form'),
  loginError: document.querySelector('#login-error'),
  logoutButton: document.querySelector('#logout-button'),
  operatorName: document.querySelector('#operator-name'),
  operatorStatus: document.querySelector('#operator-status'),
  orderForm: document.querySelector('#order-form'),
  orderError: document.querySelector('#order-error'),
  masterSelect: document.querySelector('#master-id'),
  ordersList: document.querySelector('#orders-list'),
  messagesList: document.querySelector('#messages-list'),
  callsList: document.querySelector('#calls-list'),
  totalOrders: document.querySelector('#total-orders'),
  openMessages: document.querySelector('#open-messages'),
  missedCalls: document.querySelector('#missed-calls'),
};

elements.loginForm.addEventListener('submit', (event) => {
  event.preventDefault();
  const formData = new FormData(elements.loginForm);
  const result = loginOperator(
    state,
    String(formData.get('email') ?? ''),
    String(formData.get('password') ?? ''),
  );

  if (!result.ok) {
    elements.loginError.textContent = result.error;
    return;
  }

  state = result.state;
  saveState();
  elements.loginForm.reset();
  elements.loginError.textContent = '';
  render();
});

elements.logoutButton.addEventListener('click', () => {
  state = logoutOperator(state);
  saveState();
  render();
});

elements.operatorStatus.addEventListener('change', () => {
  const operator = getCurrentOperator(state);
  if (!operator) {
    return;
  }

  state = updateOperatorStatus(state, operator.id, elements.operatorStatus.value);
  saveState();
  render();
});

elements.orderForm.addEventListener('submit', (event) => {
  event.preventDefault();
  const formData = new FormData(elements.orderForm);

  try {
    const result = createOrder(state, {
      customerName: String(formData.get('customerName') ?? ''),
      phone: String(formData.get('phone') ?? ''),
      address: String(formData.get('address') ?? ''),
      serviceType: String(formData.get('serviceType') ?? ''),
      masterId: String(formData.get('masterId') ?? ''),
      note: String(formData.get('note') ?? ''),
    });

    state = result.state;
    saveState();
    elements.orderForm.reset();
    elements.orderError.textContent = `Sifaris ${result.order.masterName} adli ustaya yonlendirildi.`;
    render();
  } catch (error) {
    elements.orderError.textContent = error.message;
  }
});

elements.messagesList.addEventListener('submit', (event) => {
  event.preventDefault();
  const form = event.target;
  if (!(form instanceof HTMLFormElement)) {
    return;
  }

  const messageId = form.dataset.messageId;
  const replyInput = form.querySelector('textarea');
  if (!messageId || !replyInput) {
    return;
  }

  try {
    state = replyToMessage(state, messageId, replyInput.value);
    saveState();
    render();
  } catch (error) {
    form.querySelector('.inline-error').textContent = error.message;
  }
});

elements.callsList.addEventListener('change', (event) => {
  const target = event.target;
  if (!(target instanceof HTMLSelectElement) || !target.dataset.callId) {
    return;
  }

  state = updateCallStatus(state, target.dataset.callId, target.value);
  saveState();
  render();
});

function loadState() {
  try {
    const savedState = localStorage.getItem(storageKey);
    return savedState ? JSON.parse(savedState) : createDefaultState();
  } catch {
    return createDefaultState();
  }
}

function saveState() {
  localStorage.setItem(storageKey, JSON.stringify(state));
}

function render() {
  const operator = getCurrentOperator(state);
  const isLoggedIn = Boolean(operator);

  elements.loginView.hidden = isLoggedIn;
  elements.dashboardView.hidden = !isLoggedIn;

  if (!operator) {
    return;
  }

  elements.operatorName.textContent = operator.name;
  elements.operatorStatus.value = operator.status;
  elements.totalOrders.textContent = state.orders.length;
  elements.openMessages.textContent = state.messages.filter((message) => message.status === 'open').length;
  elements.missedCalls.textContent = state.calls.filter((call) => call.status === 'missed').length;

  renderMasters();
  renderOrders();
  renderMessages();
  renderCalls();
}

function renderMasters() {
  elements.masterSelect.replaceChildren();

  state.masters.forEach((master) => {
    const option = document.createElement('option');
    option.value = master.id;
    option.textContent = `${master.name} - ${master.specialty} (${translateStatus(master.status)})`;
    option.disabled = master.status === 'busy';
    elements.masterSelect.append(option);
  });
}

function renderOrders() {
  elements.ordersList.replaceChildren();

  if (state.orders.length === 0) {
    elements.ordersList.append(emptyState('Hec bir sifaris yaradilmadi.'));
    return;
  }

  state.orders.forEach((order) => {
    const item = document.createElement('article');
    item.className = 'card item-card';

    const title = document.createElement('h3');
    title.textContent = `${order.customerName} - ${order.serviceType}`;

    const meta = document.createElement('p');
    meta.className = 'muted';
    meta.textContent = `${order.phone} | ${order.address}`;

    const routing = document.createElement('p');
    routing.textContent = `Usta: ${order.masterName} | Operator: ${order.operatorName}`;

    const note = document.createElement('p');
    note.textContent = order.note ? `Qeyd: ${order.note}` : 'Qeyd yoxdur.';

    item.append(title, meta, routing, note);
    elements.ordersList.append(item);
  });
}

function renderMessages() {
  elements.messagesList.replaceChildren();

  state.messages.forEach((message) => {
    const item = document.createElement('article');
    item.className = 'card item-card';

    const title = document.createElement('h3');
    title.textContent = `${message.customer} (${message.channel})`;

    const text = document.createElement('p');
    text.textContent = message.text;

    const status = document.createElement('p');
    status.className = 'pill';
    status.textContent = translateMessageStatus(message.status);

    const form = document.createElement('form');
    form.className = 'reply-form';
    form.dataset.messageId = message.id;

    const reply = document.createElement('textarea');
    reply.name = 'reply';
    reply.rows = 3;
    reply.placeholder = 'Musteriye cavab yazin';
    reply.value = message.reply;

    const error = document.createElement('p');
    error.className = 'inline-error';

    const button = document.createElement('button');
    button.type = 'submit';
    button.textContent = message.status === 'answered' ? 'Cavabi yenile' : 'Cavab ver';

    form.append(reply, error, button);
    item.append(title, text, status, form);
    elements.messagesList.append(item);
  });
}

function renderCalls() {
  elements.callsList.replaceChildren();

  state.calls.forEach((call) => {
    const item = document.createElement('article');
    item.className = 'card item-card call-card';

    const details = document.createElement('div');
    const title = document.createElement('h3');
    title.textContent = call.customer;

    const meta = document.createElement('p');
    meta.className = 'muted';
    meta.textContent = `${call.phone} | ${call.topic}`;

    details.append(title, meta);

    const status = document.createElement('select');
    status.dataset.callId = call.id;
    ['new', 'missed', 'answered', 'converted'].forEach((statusKey) => {
      const option = document.createElement('option');
      option.value = statusKey;
      option.textContent = translateCallStatus(statusKey);
      option.selected = call.status === statusKey;
      status.append(option);
    });

    item.append(details, status);
    elements.callsList.append(item);
  });
}

function emptyState(text) {
  const item = document.createElement('p');
  item.className = 'empty-state';
  item.textContent = text;
  return item;
}

function translateStatus(status) {
  return status === 'available' ? 'Musait' : 'Mesgul';
}

function translateMessageStatus(status) {
  return status === 'answered' ? 'Cavablanib' : 'Aciq';
}

function translateCallStatus(status) {
  const labels = {
    new: 'Yeni',
    missed: 'Buraxilib',
    answered: 'Cavablanib',
    converted: 'Sifarise cevrildi',
  };
  return labels[status] ?? status;
}

render();
