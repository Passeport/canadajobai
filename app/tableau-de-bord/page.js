'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { supabase } from '../../lib/supabase';
import { PLANS } from '../../lib/plans';

const date = (d) => new Date(d).toLocaleDateString('fr-FR');

export default function TableauDeBord() {
  const [etat, setEtat] = useState(undefined);
  const [message, setMessage] = useState('');
  const [attente, setAttente] = useState(false);

  async function appeler(corps) {
    const { data } = await supabase.auth.getSession();
    const r = await fetch('/api/paiement', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + data.session?.access_token },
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
    if (p.error || a.error) setMessage('Impossible de charger vos données.');
    setEtat({ user: data.session.user, paiements: p.data || [], candidatures: a.data || [] });
  }

  useEffect(() => {
    (async () => {
      const id = new URLSearchParams(window.location.search).get('paiement');
      const { data } = await supabase.auth.getSession();
      if (id && data.session) {
        try {
          const { statut } = await appeler({ verifier: id });
          setMessage(statut === 'complete' ? 'Paiement confirmé. Votre abonnement est actif !' : 'Paiement pas encore confirmé. Si vous avez payé, actualisez la page dans quelques minutes.');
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
      setMessage(e.message || 'Paiement impossible pour le moment.');
      setAttente(false);
    }
  }

  if (etat === undefined) return <p>Chargement…</p>;
  if (etat === null) return <div className="carte"><p>Connectez-vous pour voir votre espace.</p><Link className="btn" href="/connexion">Connexion</Link></div>;

  // Abonnement actif : le plus cher parmi les paiements non expirés
  const actif = etat.paiements
    .filter((p) => p.status === 'complete' && new Date(p.expires_at) > new Date())
    .sort((a, b) => b.amount - a.amount)[0];
  const plan = actif && PLANS[actif.plan];
  const debut = actif && new Date(new Date(actif.expires_at) - 30 * 24 * 3600 * 1000).toISOString().slice(0, 10);
  const utilisees = actif ? etat.candidatures.filter((c) => c.sent_at >= debut).length : 0;

  return (
    <>
      <h1>Mon espace</h1>
      <p className="petit">{etat.user.email}</p>
      <button className="lien" onClick={async () => { await supabase.auth.signOut(); setEtat(null); }}>Se déconnecter</button>
      {message && <p className="message">{message}</p>}
      <div className="carte">
        {plan
          ? <p><strong>Abonnement {plan.nom}</strong> actif jusqu&apos;au {date(actif.expires_at)}. Candidatures sur la période : {utilisees} / {plan.quota ?? 'illimité'}.</p>
          : <p>Aucun abonnement actif. <Link href="/cv">Créez d&apos;abord votre CV</Link>, puis choisissez une formule.</p>}
      </div>

      <h2>Abonnements (30 jours, renouvellement manuel)</h2>
      <div className="grille">
        {Object.entries(PLANS).map(([id, p]) => (
          <div className="carte" key={id}>
            <h3>{p.nom}</h3>
            <div className="prix">{p.prix.toLocaleString('fr-FR')} FCFA</div>
            <ul>{p.avantages.map((a) => <li key={a}>{a}</li>)}</ul>
            <button className="btn" disabled={attente} onClick={() => payer(id)}>Payer par Mobile Money</button>
          </div>
        ))}
      </div>

      <h2>Entreprises canadiennes contactées</h2>
      {etat.candidatures.length === 0 ? <p>Aucune candidature envoyée pour le moment.</p> : (
        <div className="tableau">
          <table>
            <thead><tr><th>Date</th><th>Entreprise</th><th>Poste</th><th>Ville</th><th>Type</th></tr></thead>
            <tbody>
              {etat.candidatures.map((c) => (
                <tr key={c.id}>
                  <td>{date(c.sent_at)}</td><td>{c.entreprise}</td><td>{c.poste}</td>
                  <td>{c.ville}{c.communaute_rurale ? ' 🌾 communauté rurale' : ''}</td>
                  <td>{c.type === 'offre' ? 'Offre publiée' : 'Candidature spontanée'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </>
  );
}
