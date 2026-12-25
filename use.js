const { loadData } = require('./modules/fetchData');
const { sortStrings } = require('./modules/sortStrings');
const { createFolder, write } = require('./modules/fileSystem');

async function saveUsers() {
  const result = await loadData('https://jsonplaceholder.typicode.com/users',
    state => console.log('isLoading:', state.isLoading));
  if (result.error) throw result.error;
  const users = sortStrings(result.data, user => user.name);
  await createFolder('users');
  // Оба столбца получены из одного массива, строки соответствуют друг другу.
  await Promise.all([
    write('users/names.txt', users.map(user => user.name).join('\n') + '\n'),
    write('users/emails.txt', users.map(user => user.email).join('\n') + '\n')
  ]);
  console.log('Сохранено пользователей:', users.length);
}
if (require.main === module) saveUsers().catch(error => {
  console.error(error.message);
  process.exitCode = 1;
});
module.exports = { saveUsers };