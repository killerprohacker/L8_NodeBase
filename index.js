const dotenv = require('dotenv');
const path = require('node:path');
const fs = require('node:fs');
const { showIfAllowed, hasEnoughMemory } = require('./os');
const { benchmark } = require('./bcrypt-test');
const { saveUsers } = require('./use');

async function main() {
  const mode = process.argv[2] || 'development';
  if (!['development', 'domain', 'production'].includes(mode)) throw Error('Неизвестный режим');
  const local = path.join(__dirname, '.env');
  dotenv.config({ path: fs.existsSync(local) ? local : local + '.example', quiet: true });
  const result = dotenv.config({ path: path.join(__dirname, '.env.' + mode), override: true, quiet: true });
  if (result.error) throw result.error;
  const { FIRST_NAME, LAST_NAME, GROUP_NUMBER, LIST_NUMBER, MODE } = process.env;
  console.log('Режим:', MODE);
  console.log(FIRST_NAME, LAST_NAME, 'группа', GROUP_NUMBER, '№', LIST_NUMBER);
  console.log('Свободно более 4 ГиБ:', hasEnoughMemory());
  if (!showIfAllowed()) console.log('Подробности ОС доступны только admin');
  await benchmark();
  await saveUsers();
}
main().catch(error => {
  console.error(error.message);
  process.exitCode = 1;
});