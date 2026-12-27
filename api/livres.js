// Livraison des e-books : le PDF ne part qu'après contrôle du paiement chez FedaPay ou Kkiapay.
import { get } from '@vercel/blob';
import { PDFDocument, StandardFonts, rgb } from 'pdf-lib';

const NOMS_EN = { junior: 'Junior', college: 'Teens', etudiant: 'Students', pro: 'Business' };
export const PRIX = { junior: 2000, college: 3500, etudiant: 5000, pro: 10000, agent: 10000, vente: 7500, visuel: 7500, entreprise: 50000, securite: 50000 };
const NOMS = { junior: 'Junior', college: 'College et lycee', etudiant: 'Etudiants', pro: 'Pro et entreprises' };
// Produits à part : nom du fichier livré. Les ateliers sont des pages interactives, pas des PDF.
const AUTRES = { agent: 'Cree ton agent IA.pdf', vente: 'Ne perds plus un client.pdf', visuel: 'Arrete le pouce.pdf', affiches: 'Bonus - Vingt affiches pretes a creer.pdf', entreprise: 'Atelier - Cree ton entreprise d agents.html', securite: 'Atelier - Protege ton entreprise.html' };

// Le panier voyage avec le paiement : partnerId = 'genia.pro.agent'. Kkiapay le renvoie à la vérification.
// Le client peut modifier ce texte dans son navigateur : on n'accepte donc que si le montant payé
// est exactement le prix des produits nommés.
export function livresPour(montant, partenaire = '') {
  if (partenaire.startsWith('genia.')) {
    const l = [...new Set(partenaire.split('.').slice(1))];
    const bon = l.length && l.every((i) => Object.hasOwn(PRIX, i)) && l.reduce((s, i) => s + PRIX[i], 0) === montant;
    return bon ? l : [];
  }
  // Sans panier : on livre seulement si un seul panier possible correspond au montant.
  const ids = Object.keys(PRIX), t = [];
  for (let m = 1; m < 1 << ids.length; m++) {
    const l = ids.filter((_, i) => m & (1 << i));
    if (l.reduce((s, i) => s + PRIX[i], 0) === montant) t.push(l);
  }
  return t.length === 1 ? t[0] : [];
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
  const pa = String(t.partnerId || '');
  if (pa && !pa.startsWith('genia.')) return [];
  return livresPour(Number(t.amount), pa);
}

export const feda = (e = process.env) => ({
  cle: e.FEDAPAY_SECRET_KEY,
  // Le mode test est impossible en production : il donnerait les livres gratuitement.
  base: e.FEDAPAY_SANDBOX === '1' && e.VERCEL_ENV !== 'production' ? 'https://sandbox-api.fedapay.com/v1' : 'https://api.fedapay.com/v1',
});

// Référence FedaPay : f<numéro>-<secret>. Les numéros se suivent, donc le secret empêche de deviner celle d'un autre.
export async function verifierFeda(ref, c = feda(), f = fetch) {
  const m = /^f(\d+)-([0-9a-f]{24})$/.exec(ref);
  if (!m || !c.cle) return [];
  const r = await f(`${c.base}/transactions/${m[1]}`, { headers: { authorization: 'Bearer ' + c.cle }, signal: AbortSignal.timeout(15000) });
  if (r.status === 404) return [];
  if (!r.ok) throw new Error('fedapay ' + r.status);
  const o = await r.json(), t = o['v1/transaction'] || o.transaction || o, d = t.custom_metadata || {};
  if (String(t.id) !== m[1] || !['approved', 'transferred'].includes(t.status) || d.cle !== m[2]) return [];
  return String(d.panier || '').startsWith('genia.') ? livresPour(Number(t.amount), d.panier) : [];
}

export async function marquer(octets, ref) {
  const d = await PDFDocument.load(octets), p = await d.embedFont(StandardFonts.Helvetica);
  d.getPages().forEach((g, i) => i && g.drawText(`Exemplaire ${ref.split('-')[0]}`, { x: 40, y: 12, size: 6.5, font: p, color: rgb(.42, .35, .47) }));
  return d.save();
}

const json = (o, s = 200) => Response.json(o, { status: s, headers: { 'cache-control': 'no-store' } });

export async function GET(req) {
  const c = conf(), q = new URL(req.url).searchParams, ref = q.get('ref'), id = q.get('livre'), en = q.get('langue') === 'en';
  const kk = !!(c.pub && c.priv && c.sec), fe = !!feda().cle, pret = c.blob && (kk || fe);
  if (!ref) return json(pret && fe ? { pret, mode: 'fedapay' } : pret ? { pret, cle: c.pub, test: c.test } : { pret });
  if (!pret) return json({ erreur: 'attente' }, 503);
  if (!/^[\w-]{6,64}$/.test(ref)) return json({ erreur: 'reference' }, 400);
  let l;
  try { l = ref[0] === 'f' && ref.includes('-') ? await verifierFeda(ref) : kk ? await verifier(ref, c) : []; } catch (e) { console.error(e); return json({ erreur: 'service' }, 502); }
  if (!l.length) return json({ erreur: 'introuvable' }, 404);
  if (l.length > 1) l = [...l, 'affiches']; // livret offert à partir de deux produits
  if (!id) return json({ livres: l });
  if (!l.includes(id)) return json({ erreur: 'non-achete' }, 403);
  try {
    if (AUTRES[id]?.endsWith('.html')) {
      const b = await get(`livres/${id}.html`, { access: 'private' });
      if (!b?.stream) throw new Error('fichier absent : ' + id);
      const page = (await new Response(b.stream).text()).replace('<!--REF-->', ', référence ' + ref.split('-')[0]);
      return new Response(page, { headers: { 'content-type': 'text/html; charset=utf-8', 'cache-control': 'no-store',
        'content-disposition': `attachment; filename="${AUTRES[id]}"` } });
    }
    const b = await get(`livres/${en && !AUTRES[id] ? 'en-' : ''}${id}.pdf`, { access: 'private' });
    if (!b?.stream) throw new Error('fichier absent : ' + id);
    const pdf = await marquer(await new Response(b.stream).arrayBuffer(), ref);
    return new Response(pdf, { headers: { 'content-type': 'application/pdf', 'cache-control': 'no-store',
      'content-disposition': `attachment; filename="${AUTRES[id] ? AUTRES[id].slice(0, -4) : en ? 'Master AI - ' + NOMS_EN[id] : 'Maitrise l IA - ' + NOMS[id]}.pdf"` } });
  } catch (e) { console.error(e); return json({ erreur: 'service' }, 502); }
}
