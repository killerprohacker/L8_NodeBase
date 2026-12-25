const { test } = require('node:test');
const assert = require('node:assert/strict');
const { showIfAllowed } = require('./os');

test('Роль user', () => assert.equal(showIfAllowed('user'), false));
test('Проверка памяти', () => {
  const { hasEnoughMemory } = require('./os');
  assert.equal(typeof hasEnoughMemory(), 'boolean');
});
