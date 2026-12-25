const collator = new Intl.Collator('ru', { sensitivity: 'base' });
function sortStrings(items, getName = value => value) {
  const key = item => getName(item).replace(/\s/g, '');
  return [...items].sort((a, b) => collator.compare(key(a), key(b)));
}
module.exports = { sortStrings };