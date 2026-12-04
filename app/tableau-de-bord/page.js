'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { supabase } from '../../lib/supabase';
import { PLANS } from '../../lib/plans';
import { useLangue } from '../../lib/langue';

export default function TableauDeBord() {
  const { langue, t } = useLangue();
  const date = (d) => new Date(d).toLocaleDateString(t('fr-FR', 'en-CA'));
  const [etat, setEtat] = useState(undefined);
  const [message, setMessage] = useState('');
  const [attente, setAttente] = useState(false);

  async function appeler(corps) {
    const { data } = await supabase.auth.getSession();
    const r = await fetch('/api/paiement', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-langue': langue, Authorization: 'Bearer ' + data.session?.access_token },
      body: JSON.stringify(corps),
    });
    const json = await r.json();
    if (!r.ok) throw new Error(json.erreur);
    return json;
  }

  async function charger() {
    const { data } = await supabase.auth.getSession();
    if (!data.session) return setEtat(null);
    const [p, a] = await Promise.all([
      supabase.from('payments').select('*').order('created_at', { ascending: false }),
      supabase.from('applications').select('*').order('sent_at', { ascending: false }),
    ]);
    if (p.error || a.error) setMessage(t('Impossible de charger vos données.', 'Unable to load your data.'));
    setEtat({ user: data.session.user, paiements: p.data || [], candidatures: a.data || [] });
  }

  useEffect(() => {
    (async () => {
      const id = new URLSearchParams(window.location.search).get('paiement');
      const { data } = await supabase.auth.getSession();
      if (id && data.session) {
        try {
          const { statut } = await appeler({ verifier: id });
          setMessage(statut === 'complete' ? t('Paiement confirmé. Votre abonnement est actif !', 'Payment confirmed. Your subscription is active!') : t('Paiement pas encore confirmé. Si vous avez payé, actualisez la page dans quelques minutes.', 'Payment not confirmed yet. If you paid, refresh this page in a few minutes.'));
        } catch (e) { setMessage(e.message); }
      }
      await charger();
    })();
  }, []);

  async function payer(plan) {
    setAttente(true);
    setMessage('');
    try {
      const { url } = await appeler({ plan });
      window.location.href = url;
    } catch (e) {
      setMessage(e.message || t('Paiement impossible pour le moment.', 'Payment is not possible right now.'));
      setAttente(false);
    }
  }

  if (etat === undefined) return <p>{t('Chargement…', 'Loading…')}</p>;
  if (etat === null) return <div className="carte"><p>{t('Connectez-vous pour voir votre espace.', 'Sign in to view your account.')}</p><Link className="btn" href="/connexion">{t('Connexion', 'Sign in')}</Link></div>;

  // Abonnement actif : le plus cher parmi les paiements non expirés
  const actif = etat.paiements
    .filter((p) => p.status === 'complete' && new Date(p.expires_at) > new Date())
    .sort((a, b) => b.amount - a.amount)[0];
  const plan = actif && PLANS[actif.plan];
  const debut = actif && new Date(new Date(actif.expires_at) - 30 * 24 * 3600 * 1000).toISOString().slice(0, 10);
  const utilisees = actif ? etat.candidatures.filter((c) => c.sent_at >= debut).length : 0;

  return (
    <>
      <h1>{t('Mon espace', 'My account')}</h1>
      <p className="petit">{etat.user.email}</p>
      <button className="lien" onClick={async () => { await supabase.auth.signOut(); setEtat(null); }}>{t('Se déconnecter', 'Sign out')}</button>
      {message && <p className="message">{message}</p>}
      <div className="carte">
        {plan
          ? <p><strong>{t('Abonnement', 'Plan')} {plan.nom}</strong> {t('actif jusqu’au', 'active until')} {date(actif.expires_at)}. {t('Candidatures sur la période', 'Applications this period')} : {utilisees} / {plan.quota ?? t('illimité', 'unlimited')}.</p>
          : <p>{t('Aucun abonnement actif.', 'No active subscription.')} <Link href="/cv">{t('Créez d’abord votre CV', 'First create your resume')}</Link>{t(', puis choisissez une formule.', ', then choose a plan.')}</p>}
      </div>

      <h2>{t('Abonnements (30 jours, renouvellement manuel)', 'Plans (30 days, manual renewal)')}</h2>
      <div className="grille">
        {Object.entries(PLANS).map(([id, p]) => (
          <div className="carte" key={id}>
            <h3>{p.nom}</h3>
            <div className="prix">{p.prix.toLocaleString(t('fr-FR', 'en-US'))} FCFA</div>
            <ul>{t(p.avantages, p.avantagesEn).map((a) => <li key={a}>{a}</li>)}</ul>
            <button className="btn" disabled={attente} onClick={() => payer(id)}>{t('Payer par Mobile Money', 'Pay with Mobile Money')}</button>
          </div>
        ))}
      </div>

      <h2>{t('Entreprises canadiennes contactées', 'Canadian companies contacted')}</h2>
      {etat.candidatures.length === 0 ? <p>{t('Aucune candidature envoyée pour le moment.', 'No applications sent yet.')}</p> : (
        <div className="tableau">
          <table>
            <thead><tr><th>Date</th><th>{t('Entreprise', 'Company')}</th><th>{t('Poste', 'Position')}</th><th>{t('Ville', 'City')}</th><th>Type</th></tr></thead>
            <tbody>
              {etat.candidatures.map((c) => (
                <tr key={c.id}>
                  <td>{date(c.sent_at)}</td><td>{c.entreprise}</td><td>{c.poste}</td>
                  <td>{c.ville}{c.communaute_rurale ? t(' 🌾 communauté rurale', ' 🌾 rural community') : ''}</td>
                  <td>{c.type === 'offre' ? t('Offre publiée', 'Posted job') : t('Candidature spontanée', 'Unsolicited application')}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </>
  );
}
