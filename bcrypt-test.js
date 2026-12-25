const bcrypt = require('bcrypt');
const { randomUUID } = require('node:crypto');

async function measure(index) {
  const password = randomUUID();
  const start = performance.now();
  await bcrypt.hash(password, 10);
  const ms = performance.now() - start;
  console.log('Пароль №' + index + ': ' + ms.toFixed(1) + ' мс');
  return ms;
}
async function benchmark() {
  const times = await Promise.all(Array.from({ length: 13 }, (_, i) => measure(i + 1)));
  console.log('Вывод: bcrypt выполняет хеширование в пуле libuv. При стандартных четырёх рабочих потоках часть из 13 задач ждёт очереди. Время включает ожидание и вычисление, поэтому результаты часто идут группами.');
  return times;
}
module.exports = { benchmark };
if (require.main === module) benchmark().catch(console.error);
