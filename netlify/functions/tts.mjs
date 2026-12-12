import { env, json, authorize, needsLogin } from './_shared/auth.mjs';
const esc = (s) => String(s).replace(/[<>&"']/g, (c) => ({ '<': '&lt;', '>': '&gt;', '&': '&amp;', '"': '&quot;', "'": '&apos;' }[c]));
export default async (req) => {
  const key = env('AZURE_SPEECH_KEY'), region = env('AZURE_SPEECH_REGION');
  if (req.method === 'GET') return json({ ok: !!(key && region), needsCode: needsLogin() });
  if (req.method !== 'POST') return json({ error: 'Método no permitido' }, 405);
  if (!key || !region) return json({ error: 'La voz no está configurada' }, 503);
  const body = await req.json().catch(() => null);
  if (!body) return json({ error: 'Petición no válida' }, 400);
  if (!(await authorize(req, body)).ok) return json({ error: 'Inicia sesión para generar audio' }, 401);
  const texts = (Array.isArray(body.texts) ? body.texts : []).slice(0, 8).map((t) => String(t).slice(0, 1200));
  const voice = env('AZURE_VOICE') || 'es-ES-AlvaroNeural', rate = env('AZURE_RATE') || '0%';
  const clips = [];
  for (const t of texts) {
    const ssml = `<speak version="1.0" xml:lang="es-ES"><voice name="${esc(voice)}"><prosody rate="${esc(rate)}">${esc(t)}</prosody></voice></speak>`;
    const r = await fetch(`https://${region}.tts.speech.microsoft.com/cognitiveservices/v1`, {
      method: 'POST',
      headers: { 'Ocp-Apim-Subscription-Key': key, 'Content-Type': 'application/ssml+xml', 'X-Microsoft-OutputFormat': 'audio-24khz-48kbitrate-mono-mp3', 'User-Agent': 'runn' },
      body: ssml,
    });
    if (r.status === 429) return json({ error: 'Demasiadas peticiones', retry: +(r.headers.get('retry-after') || 15) }, 429);
    if (!r.ok) return json({ error: 'Error del servicio de voz ' + r.status }, 502);
    clips.push(Buffer.from(await r.arrayBuffer()).toString('base64'));
  }
  return json({ clips });
};
export const config = { path: '/api/tts' };
