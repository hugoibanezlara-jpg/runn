import { env, json, authorize, needsLogin, claude } from './_shared/auth.mjs';
import { shotPrompt } from './_shared/prompts.mjs';
export default async (req) => {
  if (req.method === 'GET') return json({ ok: !!env('ANTHROPIC_API_KEY'), needsCode: needsLogin() });
  if (req.method !== 'POST') return json({ error: 'Método no permitido' }, 405);
  const body = await req.json().catch(() => null);
  if (!body) return json({ error: 'Petición no válida' }, 400);
  if (!(await authorize(req, body)).ok) return json({ error: 'Inicia sesión para leer capturas' }, 401);
  const imgs = (Array.isArray(body.images) ? body.images : []).slice(0, 3);
  if (!imgs.length) return json({ error: 'No hay imágenes' }, 400);
  for (const i of imgs) {
    if (!i || !/^image\/(jpeg|png|webp|gif)$/.test(i.media_type) || typeof i.data !== 'string' || i.data.length > 4_000_000)
      return json({ error: 'Imagen no válida o demasiado grande' }, 400);
  }
  const today = /^\d{4}-\d{2}-\d{2}$/.test(body.today) ? body.today : new Date().toISOString().slice(0, 10);
  try {
    const text = await claude({
      max_tokens: 1200,
      messages: [{ role: 'user', content: [
        ...imgs.map((i) => ({ type: 'image', source: { type: 'base64', media_type: i.media_type, data: i.data } })),
        { type: 'text', text: shotPrompt(today) },
      ] }],
    });
    const m = text.match(/\{[\s\S]*\}/);
    let data = null; try { data = m ? JSON.parse(m[0]) : null; } catch (e) {}
    return json({ data });
  } catch (e) { return json({ error: e.message }, 502); }
};
export const config = { path: '/api/vision' };
