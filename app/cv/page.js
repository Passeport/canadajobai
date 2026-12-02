'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { supabase } from '../../lib/supabase';

const CHAMPS = [
  ['prenom', 'Prénom'], ['nom', 'Nom'], ['email', 'Email', 'email'], ['telephone', 'Téléphone', 'tel'],
  ['lieu', 'Ville / Pays'], ['metier', 'Métier visé'], ['secteur', "Secteur d'activité"], ['annees', "Années d'expérience", 'number'],
];
const ZONES = [
  ['experiences', 'Vos expériences (poste, entreprise, ville, dates, ce que vous avez réalisé, avec des chiffres si possible)'],
  ['competences', 'Compétences'], ['formation', 'Formation (diplôme, école, année)'], ['langues', 'Langues et niveaux'],
];
const REGIONS = ['Tout le Canada', 'Communautés Rurales', 'Québec', 'Ontario', 'Manitoba', 'Saskatchewan', 'Alberta', 'Colombie-Britannique', 'Provinces de l’Atlantique'];

export default function PageCV() {
  const [session, setSession] = useState(undefined);
  const [cv, setCv] = useState(null);
  const [form, setForm] = useState(null);
  const [message, setMessage] = useState('');
  const [attente, setAttente] = useState(false);

  useEffect(() => {
    supabase.auth.getSession().then(async ({ data }) => {
      if (data.session) {
        const { data: ligne } = await supabase.from('cvs').select('form, cv').maybeSingle();
        if (ligne) { setForm(ligne.form); setCv(ligne.cv); }
      }
      setSession(data.session);
    });
  }, []);

  async function generer(e) {
    e.preventDefault();
    const f = Object.fromEntries(new FormData(e.target));
    setAttente(true);
    setMessage('');
    try {
      const { data } = await supabase.auth.getSession();
      const r = await fetch('/api/cv', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + data.session?.access_token },
        body: JSON.stringify(f),
      });
      const json = await r.json();
      if (!r.ok) throw new Error(json.erreur);
      setForm(f);
      setCv(json.cv);
      setMessage('Votre CV est prêt, plus bas. Relisez-le et vérifiez chaque information.');
    } catch (err) {
      setMessage(err.message || 'Une erreur est survenue. Réessayez.');
    }
    setAttente(false);
  }

  if (session === undefined) return <p>Chargement…</p>;
  if (!session) return <div className="carte"><p>Créez d&apos;abord votre compte gratuit.</p><Link className="btn" href="/connexion">Créer mon compte</Link></div>;

  const fr = form?.langueCv === 'Français';
  const t = fr
    ? { profil: 'Profil professionnel', comp: 'Compétences clés', exp: 'Expérience professionnelle', form: 'Formation', lang: 'Langues' }
    : { profil: 'Professional Summary', comp: 'Key Skills', exp: 'Work Experience', form: 'Education', lang: 'Languages' };

  return (
    <>
      <div className="non-imprime">
        <h1>Créer mon CV Canadien</h1>
        <form onSubmit={generer} className="carte">
          {CHAMPS.map(([n, l, type]) => (
            <label key={n}>{l}<input name={n} type={type || 'text'} min={type === 'number' ? 0 : undefined} defaultValue={form?.[n] || ''} required /></label>
          ))}
          <label>Région souhaitée au Canada
            <select name="region" defaultValue={form?.region}>{REGIONS.map((r) => <option key={r}>{r}</option>)}</select>
          </label>
          <label>Langue du CV
            <select name="langueCv" defaultValue={form?.langueCv}><option>Anglais</option><option>Français</option></select>
          </label>
          {ZONES.map(([n, l]) => (
            <label key={n}>{l}<textarea name={n} rows={n === 'experiences' ? 7 : 3} maxLength={4000} defaultValue={form?.[n] || ''} required /></label>
          ))}
          <label className="case"><input type="checkbox" required />J&apos;accepte que ces informations soient traitées par une IA (Google Gemini), enregistrées, et utilisées pour préparer et envoyer mes candidatures si je m&apos;abonne.</label>
          <button className="btn" disabled={attente}>{attente ? 'L’IA rédige (environ 30 secondes)…' : 'Générer mon CV'}</button>
        </form>
        {message && <p className="message">{message}</p>}
        {cv && <button className="btn sombre" onClick={() => window.print()}>Télécharger en PDF</button>}
        {cv && <p className="petit">Dans la fenêtre qui s&apos;ouvre, choisissez « Enregistrer en PDF » et décochez « En-têtes et pieds de page ».</p>}
      </div>

      {cv && form && (
        <article className="cv">
          <h1>{form.prenom} {form.nom}</h1>
          <p>{cv.titre}</p>
          <p>{form.lieu} | {form.telephone} | {form.email}</p>
          <h2>{t.profil}</h2><p>{cv.profil}</p>
          <h2>{t.comp}</h2><ul>{cv.competences?.map((c, i) => <li key={i}>{c}</li>)}</ul>
          <h2>{t.exp}</h2>
          {cv.experiences?.map((x, i) => (
            <div key={i}>
              <h3>{x.poste}</h3>
              <p>{[x.entreprise, x.lieu, x.dates].filter(Boolean).join(' | ')}</p>
              <ul>{x.realisations?.map((a, j) => <li key={j}>{a}</li>)}</ul>
            </div>
          ))}
          <h2>{t.form}</h2><ul>{cv.formation?.map((c, i) => <li key={i}>{c}</li>)}</ul>
          <h2>{t.lang}</h2><ul>{cv.langues?.map((c, i) => <li key={i}>{c}</li>)}</ul>
        </article>
      )}
    </>
  );
}
