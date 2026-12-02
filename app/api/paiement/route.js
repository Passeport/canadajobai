import { admin, utilisateur, confirmerPaiement } from '../../../lib/serveur';
import { PLANS } from '../../../lib/plans';

const erreur = (message, status) => Response.json({ erreur: message }, { status });

export async function POST(req) {
  try {
    const user = await utilisateur(req);
    if (!user) return erreur('Veuillez vous reconnecter.', 401);
    const { plan, verifier } = await req.json();
    const db = admin();

    // Vérification au retour du client
    if (verifier) {
      const { data } = await db.from('payments').select('id').eq('id', verifier).eq('user_id', user.id).maybeSingle();
      if (!data) return erreur('Paiement introuvable.', 404);
      return Response.json(await confirmerPaiement(verifier));
    }

    // Nouveau paiement : le prix est décidé par le serveur, jamais par le navigateur
    if (!Object.hasOwn(PLANS, plan)) return erreur('Formule inconnue.', 400);
    if (!process.env.NEXT_PUBLIC_NOTCHPAY_PUBLIC_KEY) return erreur('Les paiements ouvrent bientôt.', 503);

    const { data: cv } = await db.from('cvs').select('user_id').eq('user_id', user.id).maybeSingle();
    if (!cv) return erreur("Créez d'abord votre CV, puis revenez vous abonner.", 400);

    const id = 'cja_' + crypto.randomUUID();
    const p = PLANS[plan];
    const { error } = await db.from('payments').insert({ id, user_id: user.id, plan, amount: p.prix });
    if (error) throw error;

    const site = (process.env.NEXT_PUBLIC_SITE_URL || new URL(req.url).origin).replace(/\/$/, '');
    const r = await fetch('https://api.notchpay.co/payments', {
      method: 'POST',
      headers: { Authorization: process.env.NEXT_PUBLIC_NOTCHPAY_PUBLIC_KEY, 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify({
        amount: p.prix,
        currency: 'XAF',
        customer: { email: user.email, phone: user.user_metadata?.whatsapp },
        description: `CanadaJobAI ${p.nom} - 30 jours`,
        reference: id,
        callback: `${site}/tableau-de-bord?paiement=${id}`,
      }),
    });
    const json = await r.json();
    if (!r.ok || !json.authorization_url) {
      console.error('NotchPay', r.status, json);
      return erreur('NotchPay a refusé le paiement. Réessayez plus tard.', 502);
    }
    const { error: maj } = await db.from('payments').update({ notch_reference: json.transaction?.reference }).eq('id', id);
    if (maj) throw maj;
    return Response.json({ url: json.authorization_url });
  } catch (e) {
    console.error(e);
    return erreur('Une erreur est survenue.', 500);
  }
}
