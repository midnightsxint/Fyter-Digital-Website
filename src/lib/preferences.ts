export function rememberInterface() {
  try { return JSON.parse(localStorage.getItem('fyter_cookie_prefs') || '{}').preferences !== false; }
  catch { return false; }
}
