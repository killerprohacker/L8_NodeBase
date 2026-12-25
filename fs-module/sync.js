const fs = require('node:fs');
const path = require('node:path');
const { root, resolvePath, dataFile, cleanText } = require('./paths');

function writeSync(name, text) {
  return fs.writeFileSync(dataFile(name), text, 'utf8');
}

function readSync(name) {
  return fs.readFileSync(dataFile(name), 'utf8');
}

function replaceSync(name, text) {
  return fs.writeFileSync(dataFile(name), text, { flag: 'w' });
}

function clearSync(name) {
  return fs.truncateSync(dataFile(name), 0);
}

function cleanSync(name) {
  const text = readSync(name);
  return replaceSync(name, cleanText(text));
}

function copySync(from, to) {
  return fs.copyFileSync(dataFile(from), dataFile(to));
}

function createFolderSync(name) {
  return fs.mkdirSync(resolvePath(name), { recursive: true });
}

function removeFolderSync(name) {
  return fs.rmdirSync(resolvePath(name));
}

function listSync(folder = '') {
  const dir = folder ? resolvePath(folder) : root;
  const paths = [];
  const entries = fs.readdirSync(dir, { withFileTypes: true });
  for (const entry of entries) {
    const item = path.join(dir, entry.name);
    if (entry.isSymbolicLink()) continue;
    if (entry.isDirectory()) {
      if (/^(node_modules|\..*|os|modules|fs-module|tests?)$/i.test(entry.name)) continue;
      paths.push(...listSync(item));
    } else if (entry.isFile() && /\.(txt|json|rtf)$/i.test(entry.name)
        && !/^(package(-lock)?\.json|\..*)$/i.test(entry.name)) {
      paths.push(item);
    }
  }
  return paths;
}

function removeAllSync(folder = '') {
  // Сохраняем исходники и служебные папки, удаляем только данные лабораторной.
  const dir = folder ? resolvePath(folder) : root;
  const files = listSync(folder);
  for (const file of files) fs.unlinkSync(dataFile(file));
  function prune(current) {
    for (const entry of fs.readdirSync(current, { withFileTypes: true })) {
      if (!entry.isDirectory() || /^(node_modules|\..*|os|modules|fs-module|tests?)$/i.test(entry.name)) continue;
      const child = resolvePath(path.join(current, entry.name));
      prune(child);
      if ((fs.readdirSync(child)).length === 0) fs.rmdirSync(child);
    }
  }
  prune(dir);
  return files.length;
}

module.exports = { writeSync, readSync, replaceSync, clearSync, cleanSync, copySync, createFolderSync, removeFolderSync, listSync, removeAllSync };
