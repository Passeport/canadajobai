import crypto from 'node:crypto';
import { admin, confirmerPaiement } from '../../../lib/serveur';

// NotchPay appelle cette adresse après un paiement
export async function POST(req) {
  const secret = process.env.NOTCHPAY_WEBHOOK_SECRET;
  if (!secret) return new Response('Non configuré', { status: 503 });

  const corps = await req.text();
  const recue = Buffer.from(req.headers.get('x-notch-signature') || '');
  const attendue = Buffer.from(crypto.createHmac('sha256', secret).update(corps).digest('hex'));
  if (recue.length !== attendue.length || !crypto.timingSafeEqual(recue, attendue)) {
    return new Response('Signature invalide', { status: 401 });
  }

  try {
    const d = JSON.parse(corps).data || {};
    const refs = [d.reference, d.trxref, d.merchant_reference].filter((x) => typeof x === 'string');
    const db = admin();
    for (const colonne of ['id', 'notch_reference']) {
      const { data, error } = await db.from('payments').select('id').in(colonne, refs).limit(1);
      if (error) throw error;
      if (data.length) {
        await confirmerPaiement(data[0].id);
        break;
      }
    }
    return new Response('OK');
  } catch (e) {
    console.error(e);
    return new Response('Erreur', { status: 500 });
  }
}
