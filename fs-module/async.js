const fsp = require('node:fs/promises');
const path = require('node:path');
const { root, resolvePath, dataFile, cleanText } = require('./paths');

async function write(name, text) {
  return await fsp.writeFile(dataFile(name), text, 'utf8');
}

async function read(name) {
  return await fsp.readFile(dataFile(name), 'utf8');
}

async function replace(name, text) {
  return await fsp.writeFile(dataFile(name), text, { flag: 'w' });
}

async function clear(name) {
  return await fsp.truncate(dataFile(name), 0);
}

async function clean(name) {
  const text = await read(name);
  return replace(name, cleanText(text));
}

async function copy(from, to) {
  return await fsp.copyFile(dataFile(from), dataFile(to));
}

async function createFolder(name) {
  return await fsp.mkdir(resolvePath(name), { recursive: true });
}

async function removeFolder(name) {
  return await fsp.rmdir(resolvePath(name));
}

async function list(folder = '') {
  const dir = folder ? resolvePath(folder) : root;
  const paths = [];
  const entries = await fsp.readdir(dir, { withFileTypes: true });
  for (const entry of entries) {
    const item = path.join(dir, entry.name);
    if (entry.isSymbolicLink()) continue;
    if (entry.isDirectory()) {
      if (/^(node_modules|\..*|os|modules|fs-module|tests?)$/i.test(entry.name)) continue;
      paths.push(...await list(item));
    } else if (entry.isFile() && /\.(txt|json|rtf)$/i.test(entry.name)
        && !/^(package(-lock)?\.json|\..*)$/i.test(entry.name)) {
      paths.push(item);
    }
  }
  return paths;
}

async function removeAll(folder = '') {
  // Сохраняем исходники и служебные папки, удаляем только данные лабораторной.
  const dir = folder ? resolvePath(folder) : root;
  const files = await list(folder);
  for (const file of files) await fsp.unlink(dataFile(file));
  async function prune(current) {
    for (const entry of await fsp.readdir(current, { withFileTypes: true })) {
      if (!entry.isDirectory() || /^(node_modules|\..*|os|modules|fs-module|tests?)$/i.test(entry.name)) continue;
      const child = resolvePath(path.join(current, entry.name));
      await prune(child);
      if ((await fsp.readdir(child)).length === 0) await fsp.rmdir(child);
    }
  }
  await prune(dir);
  return files.length;
}

module.exports = { write, read, replace, clear, clean, copy, createFolder, removeFolder, list, removeAll };
