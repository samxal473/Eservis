export const initialOperators = [
  {
    id: 'op-1',
    name: 'Aysel Operator',
    email: 'aysel@eservis.local',
    password: 'operator123',
    status: 'available',
  },
  {
    id: 'op-2',
    name: 'Rauf Operator',
    email: 'rauf@eservis.local',
    password: 'operator123',
    status: 'busy',
  },
];

export const initialMasters = [
  { id: 'master-1', name: 'Elvin Usta', specialty: 'Kondisioner', status: 'available' },
  { id: 'master-2', name: 'Murad Usta', specialty: 'Santexnik', status: 'available' },
  { id: 'master-3', name: 'Nigar Usta', specialty: 'Elektrik', status: 'busy' },
  { id: 'master-4', name: 'Orxan Usta', specialty: 'Mebel', status: 'available' },
];

export const initialMessages = [
  {
    id: 'msg-1',
    customer: 'Kamran Aliyev',
    channel: 'WhatsApp',
    text: 'Kondisioner servis qiymeti ne qederdir?',
    reply: '',
    status: 'open',
    createdAt: '2026-05-07T13:30:00.000Z',
  },
  {
    id: 'msg-2',
    customer: 'Lale Hesenova',
    channel: 'Sayt',
    text: 'Usta bu gun gele biler?',
    reply: 'Beli, uygun usta secilib ve sizinle elaqe saxlayacaq.',
    status: 'answered',
    createdAt: '2026-05-07T14:10:00.000Z',
  },
];

export const initialCalls = [
  {
    id: 'call-1',
    customer: 'Samir Memmedov',
    phone: '+994 50 111 22 33',
    topic: 'Santexnik cagiris',
    status: 'missed',
    createdAt: '2026-05-07T12:45:00.000Z',
  },
  {
    id: 'call-2',
    customer: 'Gunel Abbasova',
    phone: '+994 55 444 55 66',
    topic: 'Elektrik nasazligi',
    status: 'answered',
    createdAt: '2026-05-07T15:05:00.000Z',
  },
];

const requiredOrderFields = ['customerName', 'phone', 'address', 'serviceType', 'masterId'];

export function createDefaultState() {
  return {
    operators: structuredClone(initialOperators),
    masters: structuredClone(initialMasters),
    messages: structuredClone(initialMessages),
    calls: structuredClone(initialCalls),
    orders: [],
    currentOperatorId: null,
  };
}

export function loginOperator(state, email, password) {
  const normalizedEmail = email.trim().toLowerCase();
  const operator = state.operators.find((item) => item.email.toLowerCase() === normalizedEmail);

  if (!operator || operator.password !== password) {
    return { ok: false, error: 'Email ve ya sifre yanlisdir.' };
  }

  return {
    ok: true,
    state: {
      ...state,
      currentOperatorId: operator.id,
    },
    operator,
  };
}

export function logoutOperator(state) {
  return {
    ...state,
    currentOperatorId: null,
  };
}

export function getCurrentOperator(state) {
  return state.operators.find((operator) => operator.id === state.currentOperatorId) ?? null;
}

export function updateOperatorStatus(state, operatorId, status) {
  if (!['available', 'busy'].includes(status)) {
    throw new Error('Operator statusu yalniz available ve ya busy ola biler.');
  }

  return {
    ...state,
    operators: state.operators.map((operator) =>
      operator.id === operatorId ? { ...operator, status } : operator,
    ),
  };
}

export function createOrder(state, orderInput) {
  const missingField = requiredOrderFields.find((field) => !String(orderInput[field] ?? '').trim());
  if (missingField) {
    throw new Error('Sifaris ucun butun vacib xanalar doldurulmalidir.');
  }

  const master = state.masters.find((item) => item.id === orderInput.masterId);
  if (!master) {
    throw new Error('Secilen usta tapilmadi.');
  }

  const currentOperator = getCurrentOperator(state);
  if (!currentOperator) {
    throw new Error('Sifaris yaratmaq ucun operator daxil olmalidir.');
  }

  const order = {
    id: `order-${Date.now()}`,
    customerName: orderInput.customerName.trim(),
    phone: orderInput.phone.trim(),
    address: orderInput.address.trim(),
    serviceType: orderInput.serviceType.trim(),
    note: String(orderInput.note ?? '').trim(),
    masterId: master.id,
    masterName: master.name,
    operatorId: currentOperator.id,
    operatorName: currentOperator.name,
    status: 'directed',
    createdAt: new Date().toISOString(),
  };

  return {
    state: {
      ...state,
      orders: [order, ...state.orders],
    },
    order,
  };
}

export function replyToMessage(state, messageId, reply) {
  const trimmedReply = reply.trim();
  if (!trimmedReply) {
    throw new Error('Cavab metni bos ola bilmez.');
  }

  let found = false;
  const messages = state.messages.map((message) => {
    if (message.id !== messageId) {
      return message;
    }

    found = true;
    return {
      ...message,
      reply: trimmedReply,
      status: 'answered',
      answeredAt: new Date().toISOString(),
    };
  });

  if (!found) {
    throw new Error('Mesaj tapilmadi.');
  }

  return {
    ...state,
    messages,
  };
}

export function updateCallStatus(state, callId, status) {
  if (!['new', 'missed', 'answered', 'converted'].includes(status)) {
    throw new Error('Zeng statusu duzgun deyil.');
  }

  let found = false;
  const calls = state.calls.map((call) => {
    if (call.id !== callId) {
      return call;
    }

    found = true;
    return {
      ...call,
      status,
    };
  });

  if (!found) {
    throw new Error('Zeng tapilmadi.');
  }

  return {
    ...state,
    calls,
  };
}
