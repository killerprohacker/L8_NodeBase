const { test } = require('node:test');
const assert = require('node:assert/strict');
const { sortStrings } = require('./modules/sortStrings');
const { loadData } = require('./modules/fetchData');
test('Сортировка без пробелов', () => {
  assert.deepEqual(sortStrings(['а я','аб']), ['аб','а я']);
});
test('Состояния загрузки и ошибка', async () => {
  const states = [];
  const ok = await loadData('data:application/json,[1]', s => states.push(s.isLoading));
  assert.deepEqual(states, [true, false]);
  assert.deepEqual(ok.data, [1]);
  const failure = await loadData('data:application/json,invalid');
  assert.equal(failure.isLoading, false);
  assert.ok(failure.error instanceof Error);
});