async function loadData(url, onChange = () => {}) {
  onChange({ data: [], isLoading: true, error: null });
  let state;
  try {
    const response = await fetch(url, { signal: AbortSignal.timeout(15000) });
    if (!response.ok) throw new Error('HTTP ' + response.status);
    const data = await response.json();
    if (!Array.isArray(data)) throw new Error('Ожидался массив');
    state = { data, isLoading: false, error: null };
  } catch (error) {
    state = { data: [], isLoading: false, error };
  }
  onChange(state);
  return state;
}
module.exports = { loadData };