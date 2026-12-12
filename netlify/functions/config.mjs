import { env, json } from './_shared/auth.mjs';
/* Datos públicos para que la web se conecte a Supabase (la clave anon es pública por diseño). */
export default async () => json({
  supabaseUrl: env('SUPABASE_URL'),
  supabaseAnonKey: env('SUPABASE_ANON_KEY'),
  google: env('RUNN_GOOGLE_LOGIN') === '1',
});
export const config = { path: '/api/config' };
