import { expect, test } from 'bun:test';
import { confirmedOrderStatus } from './payment-approval';
test('staff cannot acknowledge an unpaid plan as paid', () => {
  expect(confirmedOrderStatus({status:'pending'},true)).toBe(false);
});
test('staff cannot acknowledge failed or missing purchases as paid', () => {
  expect(confirmedOrderStatus({status:'failed'},true)).toBe(false);
  expect(confirmedOrderStatus(null,true)).toBe(false);
});
test('unverified add-on purchases remain unpaid', () => {
  const addon = {tier:'addon',status:'pending'};
  expect(confirmedOrderStatus(addon,true)).toBe(false);
  expect(addon.status).toBe('pending');
});
test('confirmed paid status is read-only', () => {
  const paid = Object.freeze({status:'paid'});
  expect(confirmedOrderStatus(paid,true)).toBe(true);
});
test('regular users cannot use staff payment acknowledgement', () => {
  expect(confirmedOrderStatus({status:'paid'},false)).toBe(false);
});
