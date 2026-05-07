import assert from 'node:assert/strict';
import { test } from 'node:test';
import {
  createDefaultState,
  createOrder,
  getCurrentOperator,
  loginOperator,
  replyToMessage,
  updateCallStatus,
  updateOperatorStatus,
} from '../src/operatorPanel.js';

test('operator can login with own account', () => {
  const state = createDefaultState();
  const result = loginOperator(state, 'aysel@eservis.local', 'operator123');

  assert.equal(result.ok, true);
  assert.equal(result.operator.name, 'Aysel Operator');
  assert.equal(getCurrentOperator(result.state).email, 'aysel@eservis.local');
});

test('operator can create order and direct it to selected master', () => {
  const login = loginOperator(createDefaultState(), 'aysel@eservis.local', 'operator123');
  const { state, order } = createOrder(login.state, {
    customerName: 'Test Musteri',
    phone: '+994 50 000 00 00',
    address: 'Baki',
    serviceType: 'Kondisioner',
    masterId: 'master-1',
    note: 'Tecili',
  });

  assert.equal(state.orders.length, 1);
  assert.equal(order.masterName, 'Elvin Usta');
  assert.equal(order.operatorName, 'Aysel Operator');
  assert.equal(order.status, 'directed');
});

test('operator can answer customer messages', () => {
  const state = createDefaultState();
  const updated = replyToMessage(state, 'msg-1', 'Qiymet ucun operator sizinle elaqe saxlayacaq.');
  const message = updated.messages.find((item) => item.id === 'msg-1');

  assert.equal(message.status, 'answered');
  assert.match(message.reply, /operator/);
});

test('operator can update calls and availability status', () => {
  const login = loginOperator(createDefaultState(), 'rauf@eservis.local', 'operator123');
  const availableState = updateOperatorStatus(login.state, 'op-2', 'available');
  const updatedCallState = updateCallStatus(availableState, 'call-1', 'answered');

  assert.equal(getCurrentOperator(availableState).status, 'available');
  assert.equal(updatedCallState.calls.find((call) => call.id === 'call-1').status, 'answered');
});

test('order creation requires logged in operator', () => {
  assert.throws(
    () =>
      createOrder(createDefaultState(), {
        customerName: 'Test Musteri',
        phone: '+994 50 000 00 00',
        address: 'Baki',
        serviceType: 'Kondisioner',
        masterId: 'master-1',
      }),
    /operator daxil olmalidir/,
  );
});
