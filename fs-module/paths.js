const fs = require('node:fs');
const path = require('node:path');
const root = path.resolve(__dirname, '..');

function resolvePath(name, file = false) {
  const full = path.resolve(root, name);
  if (!full.startsWith(root + path.sep)) throw Error('Путь вне проекта');
  const parts = path.relative(root, full).split(path.sep);
  let current = root;
  for (const part of parts) {
    if (/^(node_modules|\..*|package(-lock)?\.json|os|modules|fs-module|tests?)$/i.test(part))
      throw Error('Служебный путь');
    current = path.join(current, part);
    if (fs.lstatSync(current, { throwIfNoEntry: false })?.isSymbolicLink())
      throw Error('Символическая ссылка');
  }
  if (file && !/\.(txt|json|rtf)$/i.test(full)) throw Error('Формат файла');
  return full;
}

const dataFile = name => resolvePath(name, true);
const cleanText = text => text.replace(/\d/g, '').toLowerCase();

module.exports = { root, resolvePath, dataFile, cleanText };
