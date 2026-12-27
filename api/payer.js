// Crée le paiement FedaPay. Le prix est calculé ici, jamais dans le navigateur.
import { randomBytes } from 'node:crypto';
import { PRIX, feda } from './livres.js';

const PAGES = ['', 'index', 'enfants', 'etudiants', 'pro', 'agents', 'commercants', 'en/index', 'en/', 'en/kids', 'en/students', 'en/business'];
const json = (o, s = 200) => Response.json(o, { status: s, headers: { 'cache-control': 'no-store' } });

export async function POST(req) {
  const c = feda();
  if (!c.cle) return json({ erreur: 'attente' }, 503);
  let q;
  try { q = await req.json(); } catch { return json({ erreur: 'demande' }, 400); }
  const l = Array.isArray(q?.livres) ? [...new Set(q.livres)] : [];
  if (!l.length || !l.every((i) => typeof i === 'string' && Object.hasOwn(PRIX, i))) return json({ erreur: 'panier' }, 400);
  const page = PAGES.includes(q.page) ? q.page : '', secret = randomBytes(12).toString('hex');
  const h = { authorization: 'Bearer ' + c.cle, 'content-type': 'application/json' };
  const appel = async (chemin, corps) => {
    const r = await fetch(c.base + chemin, { method: 'POST', headers: h, body: corps && JSON.stringify(corps), signal: AbortSignal.timeout(15000) });
    if (!r.ok) throw new Error('fedapay ' + chemin + ' ' + r.status);
    return r.json();
  };
  try {
    const o = await appel('/transactions', {
      description: 'GenIA : ' + l.join(', '), amount: l.reduce((s, i) => s + PRIX[i], 0), currency: { iso: 'XOF' },
      callback_url: `${new URL(req.url).origin}/${page}?cle=${secret}`, custom_metadata: { panier: 'genia.' + l.join('.'), cle: secret },
    });
    const t = o['v1/transaction'] || o.transaction || o, k = await appel(`/transactions/${t.id}/token`);
    const url = k.url || k.token?.url;
    if (!t.id || !/^https:\/\/([\w-]+\.)*fedapay\.com\//.test(url)) throw new Error('fedapay : réponse inattendue');
    return json({ url, ref: `f${t.id}-${secret}` });
  } catch (e) { console.error(e); return json({ erreur: 'service' }, 502); }
}
