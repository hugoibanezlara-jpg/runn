/* Comprueba quién llama: un usuario con sesión de Supabase (o, si se configura, el código RUNN_CODE). */
const env = (k) => (typeof Netlify !== 'undefined' && Netlify.env ? Netlify.env.get(k) : process.env[k]) || '';
export { env };
export const json = (obj, status = 200) => new Response(JSON.stringify(obj), { status, headers: { 'content-type': 'application/json', 'cache-control': 'no-store' } });

export async function authorize(req, body) {
  const url = env('SUPABASE_URL'), anon = env('SUPABASE_ANON_KEY'), code = env('RUNN_CODE');
  const h = req.headers.get('authorization') || '';
  const token = h.startsWith('Bearer ') ? h.slice(7) : '';
  if (url && anon && token) {
    try {
      const r = await fetch(url.replace(/\/$/, '') + '/auth/v1/user', { headers: { apikey: anon, authorization: 'Bearer ' + token } });
      if (r.ok) { const u = await r.json(); if (u && u.id) return { ok: true, user: u.id }; }
    } catch (e) { /* sigue */ }
  }
  if (code && body && body.code === code) return { ok: true, user: 'code' };
  if (!url && !code) return { ok: true, user: 'open' }; // sin protección configurada
  return { ok: false };
}

export const needsLogin = () => !!(env('SUPABASE_URL') || env('RUNN_CODE'));

export async function claude({ system, messages, max_tokens }) {
  const key = env('ANTHROPIC_API_KEY');
  const r = await fetch('https://api.anthropic.com/v1/messages', {
    method: 'POST',
    headers: { 'x-api-key': key, 'anthropic-version': '2023-06-01', 'content-type': 'application/json' },
    body: JSON.stringify({ model: env('ANTHROPIC_MODEL') || 'claude-sonnet-5-5', max_tokens, system, messages }),
  });
  const j = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error((j.error && j.error.message) || ('Error de la IA ' + r.status));
  return (j.content || []).filter((b) => b.type === 'text').map((b) => b.text).join('').trim();
}
