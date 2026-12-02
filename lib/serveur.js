import { createClient } from '@supabase/supabase-js';
import { PLANS } from './plans';

// Utilisé UNIQUEMENT sur le serveur (clé secrète)
export function admin() {
  return createClient(process.env.NEXT_PUBLIC_SUPABASE_URL, process.env.SUPABASE_SERVICE_ROLE_KEY, {
    auth: { persistSession: false },
  });
}

export async function utilisateur(req) {
  const jeton = (req.headers.get('authorization') || '').replace('Bearer ', '');
  if (!jeton) return null;
  const { data } = await admin().auth.getUser(jeton);
  return data?.user || null;
}

// Demande à NotchPay si le paiement est vraiment réussi, puis active 30 jours
export async function confirmerPaiement(id) {
  const db = admin();
  const { data: p } = await db.from('payments').select('*').eq('id', id).maybeSingle();
  if (!p) return { statut: 'introuvable' };
  if (p.status === 'complete') return { statut: 'complete' };
  if (!p.notch_reference) return { statut: 'pending' };

  const r = await fetch(`https://api.notchpay.co/payments/${encodeURIComponent(p.notch_reference)}`, {
    headers: { Authorization: process.env.NEXT_PUBLIC_NOTCHPAY_PUBLIC_KEY, Accept: 'application/json' },
    cache: 'no-store',
  });
  const json = await r.json().catch(() => ({}));
  const t = json.transaction;
  if (!r.ok || !t) return { statut: 'pending' };

  if (t.status === 'complete') {
    const prix = PLANS[p.plan]?.prix;
    if (!prix || Number(t.amount) < prix || t.currency !== 'XAF') return { statut: 'montant_incorrect' };
    const fin = new Date(Date.now() + 30 * 24 * 3600 * 1000).toISOString();
    const { error } = await db.from('payments').update({ status: 'complete', expires_at: fin }).eq('id', id).neq('status', 'complete');
    if (error) throw error;
  }
  return { statut: t.status };
}
