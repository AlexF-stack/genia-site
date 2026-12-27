// Livraison des e-books : le PDF ne part qu'après contrôle du paiement chez Kkiapay.
import { get } from '@vercel/blob';
import { PDFDocument, StandardFonts, rgb } from 'pdf-lib';

const NOMS_EN = { junior: 'Junior', college: 'Teens', etudiant: 'Students', pro: 'Business' };
export const PRIX = { junior: 2000, college: 3500, etudiant: 5000, pro: 10000 };
const NOMS = { junior: 'Junior', college: 'College et lycee', etudiant: 'Etudiants', pro: 'Pro et entreprises' };

// Chaque panier a un total unique : le montant payé suffit à savoir quels livres sont dus.
export function livresPour(montant) {
  const ids = Object.keys(PRIX);
  for (let m = 1; m < 1 << ids.length; m++) {
    const l = ids.filter((_, i) => m & (1 << i));
    if (l.reduce((s, i) => s + PRIX[i], 0) === montant) return l;
  }
  return [];
}

const conf = () => {
  const e = process.env;
  return {
    pub: e.KKIAPAY_PUBLIC_KEY, priv: e.KKIAPAY_PRIVATE_KEY, sec: e.KKIAPAY_SECRET_KEY,
    // Le mode test est impossible en production : il donnerait les livres gratuitement.
    test: e.KKIAPAY_SANDBOX === '1' && e.VERCEL_ENV !== 'production',
    debut: Date.parse(e.VENTE_DEPUIS || '2026-12-27'),
    blob: !!(e.BLOB_READ_WRITE_TOKEN || e.BLOB_STORE_ID),
  };
};

export async function verifier(ref, c = conf(), f = fetch) {
  const r = await f(`https://api${c.test ? '-sandbox' : ''}.kkiapay.me/api/v1/transactions/status`, {
    method: 'POST', signal: AbortSignal.timeout(15000),
    headers: { 'content-type': 'application/json', 'x-api-key': c.pub, 'x-secret-key': c.sec, 'x-private-key': c.priv },
    body: JSON.stringify({ transactionId: ref }),
  });
  if (r.status >= 500 || r.status === 401 || r.status === 403) throw new Error('kkiapay ' + r.status);
  const t = await r.json().catch(() => ({}));
  if (!r.ok || t.status !== 'SUCCESS') return [];
  const d = t.performed_at || t.performedAt;
  // Un ancien paiement (inscription à l'atelier) ne donne pas droit à un livre.
  if (!d || !(Date.parse(d) >= c.debut)) return [];
  if (t.partnerId && t.partnerId !== 'genia-livres') return [];
  return livresPour(Number(t.amount));
}

export async function marquer(octets, ref) {
  const d = await PDFDocument.load(octets), p = await d.embedFont(StandardFonts.Helvetica);
  d.getPages().forEach((g, i) => i && g.drawText(`Exemplaire ${ref}`, { x: 40, y: 12, size: 6.5, font: p, color: rgb(.42, .35, .47) }));
  return d.save();
}

const json = (o, s = 200) => Response.json(o, { status: s, headers: { 'cache-control': 'no-store' } });

export async function GET(req) {
  const c = conf(), q = new URL(req.url).searchParams, ref = q.get('ref'), id = q.get('livre'), en = q.get('langue') === 'en';
  const pret = !!(c.pub && c.priv && c.sec && c.blob);
  if (!ref) return json(pret ? { pret, cle: c.pub, test: c.test } : { pret });
  if (!pret) return json({ erreur: 'attente' }, 503);
  if (!/^[\w-]{6,64}$/.test(ref)) return json({ erreur: 'reference' }, 400);
  let l;
  try { l = await verifier(ref, c); } catch (e) { console.error(e); return json({ erreur: 'service' }, 502); }
  if (!l.length) return json({ erreur: 'introuvable' }, 404);
  if (!id) return json({ livres: l });
  if (!l.includes(id)) return json({ erreur: 'non-achete' }, 403);
  try {
    const b = await get(`livres/${en ? 'en-' : ''}${id}.pdf`, { access: 'private' });
    if (!b?.stream) throw new Error('fichier absent : ' + id);
    const pdf = await marquer(await new Response(b.stream).arrayBuffer(), ref);
    return new Response(pdf, { headers: { 'content-type': 'application/pdf', 'cache-control': 'no-store',
      'content-disposition': `attachment; filename="${en ? 'Master AI - ' + NOMS_EN[id] : 'Maitrise l IA - ' + NOMS[id]}.pdf"` } });
  } catch (e) { console.error(e); return json({ erreur: 'service' }, 502); }
}
