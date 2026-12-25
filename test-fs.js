const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const files = require('./modules/fileSystem');
for (const suffix of ['Sync', '']) {
  test('Файловые операции ' + (suffix || 'async'), async t => {
    const dir = fs.mkdtempSync(path.join(__dirname, 'sample-'));
    t.after(() => fs.rmSync(dir, {recursive:true, force:true}));
    const run = (op, ...args) => files[op + suffix](...args);
    const file = dir + '/a.txt';
    await run('createFolder', dir + '/nested');
    await run('write', file, 'Старый длинный текст');
    await run('replace', file, 'А1Б2');
    await run('clean', file);
    assert.equal(await run('read', file), 'аб');
    await run('copy', file, dir + '/nested/b.rtf');
    assert.equal(await run('read', dir + '/nested/b.rtf'), 'аб');
    await run('clear', file);
    assert.equal(await run('read', file), '');
    await run('write', dir + '/c.json', '{}');
    fs.writeFileSync(dir + '/index.js', 'test');
    assert.equal((await run('list', dir)).length, 3);
    assert.equal(await run('removeAll', dir), 3);
    assert.deepEqual(fs.readdirSync(dir), ['index.js']);
    await run('createFolder', dir + '/empty');
    await run('removeFolder', dir + '/empty');
    assert.equal(fs.existsSync(dir + '/empty'), false);
  });
}
test('Служебные файлы и выход из проекта', () => {
  for (const p of ['../test.txt', 'package.json', '.env', 'index.js', 'node_modules/a.txt'])
    assert.throws(() => files.readSync(p));
});
