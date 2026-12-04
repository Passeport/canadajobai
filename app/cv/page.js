'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { supabase } from '../../lib/supabase';
import { useLangue } from '../../lib/langue';
import { REGIONS, langueDuCv } from '../../lib/regions';

// [nom, libellé français, libellé anglais, type]
const CHAMPS = [
  ['prenom', 'Prénom', 'First name'], ['nom', 'Nom', 'Last name'], ['email', 'Email', 'Email', 'email'],
  ['telephone', 'Téléphone', 'Phone', 'tel'], ['lieu', 'Ville / Pays', 'City / Country'], ['metier', 'Métier visé', 'Target job'],
  ['secteur', "Secteur d'activité", 'Industry'], ['annees', "Années d'expérience", 'Years of experience', 'number'],
];
const ZONES = [
  ['experiences', 'Vos expériences (poste, entreprise, ville, dates, ce que vous avez réalisé, avec des chiffres si possible)', 'Your experience (position, company, city, dates, what you achieved, with figures if possible)'],
  ['competences', 'Compétences', 'Skills'],
  ['formation', 'Formation (diplôme, école, année)', 'Education (degree, school, year)'],
  ['langues', 'Langues et niveaux', 'Languages and levels'],
];

// Titres écrits sur le CV, dans la langue du document
const TITRES = {
  'Français': { profil: 'Profil professionnel', comp: 'Compétences clés', exp: 'Expérience professionnelle', form: 'Formation', lang: 'Langues', objet: 'Objet : ', locale: 'fr-CA' },
  'Anglais': { profil: 'Professional Summary', comp: 'Key Skills', exp: 'Work Experience', form: 'Education', lang: 'Languages', objet: 'Subject: ', locale: 'en-CA' },
};

function imprimer(document_) {
  document.body.dataset.impression = document_;
  window.print();
}

export default function PageCV() {
  const { langue, t } = useLangue();
  const [session, setSession] = useState(undefined);
  const [cv, setCv] = useState(null);
  const [form, setForm] = useState(null);
  const [region, setRegion] = useState(REGIONS[0][0]);
  const [message, setMessage] = useState('');
  const [attente, setAttente] = useState(false);

  useEffect(() => {
    supabase.auth.getSession().then(async ({ data }) => {
      if (data.session) {
        const { data: ligne } = await supabase.from('cvs').select('form, cv').maybeSingle();
        if (ligne) { setForm(ligne.form); setCv(ligne.cv); setRegion(ligne.form.region); }
      }
      setSession(data.session);
    });
    return () => { delete document.body.dataset.impression; };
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
        headers: { 'Content-Type': 'application/json', 'x-langue': langue, Authorization: 'Bearer ' + data.session?.access_token },
        body: JSON.stringify(f),
      });
      const brut = await r.text();
      let json;
      try { json = JSON.parse(brut); } catch { throw new Error(`HTTP ${r.status} : ${brut.slice(0, 300)}`); }
      if (!r.ok) throw new Error([json.erreur, json.detail].filter(Boolean).join('\n'));
      setForm(json.form);
      setCv(json.cv);
      setMessage(t('Votre CV et votre lettre sont prêts, plus bas. Relisez-les et vérifiez chaque information.', 'Your resume and cover letter are ready below. Read them and check every detail.'));
    } catch (err) {
      setMessage(err.message || t('Une erreur est survenue. Réessayez.', 'Something went wrong. Please try again.'));
    }
    setAttente(false);
  }

  if (session === undefined) return <p>{t('Chargement…', 'Loading…')}</p>;
  if (!session) {
    return (
      <div className="carte">
        <p>{t('Créez d’abord votre compte gratuit.', 'First create your free account.')}</p>
        <Link className="btn" href="/connexion">{t('Créer mon compte', 'Create my account')}</Link>
      </div>
    );
  }

  const titres = TITRES[cv?.langue || form?.langueCv] || TITRES.Anglais;
  const lettre = cv?.lettre;

  return (
    <>
      <div className="non-imprime">
        <h1>{t('Créer mon CV et ma lettre de motivation', 'Create my resume and cover letter')}</h1>
        <form onSubmit={generer} className="carte">
          {CHAMPS.map(([n, fr, en, type]) => (
            <label key={n}>{t(fr, en)}<input name={n} type={type || 'text'} min={type === 'number' ? 0 : undefined} defaultValue={form?.[n] || ''} required /></label>
          ))}
          <label>{t('Région souhaitée au Canada', 'Preferred region in Canada')}
            <select name="region" value={region} onChange={(e) => setRegion(e.target.value)}>
              {REGIONS.map(([fr, en]) => <option key={fr} value={fr}>{t(fr, en)}</option>)}
            </select>
          </label>
          <p className="petit">
            {langueDuCv(region) === 'Français'
              ? t('Votre CV et votre lettre seront rédigés en français.', 'Your resume and cover letter will be written in French.')
              : t('Votre CV et votre lettre seront rédigés en anglais.', 'Your resume and cover letter will be written in English.')}
          </p>
          {ZONES.map(([n, fr, en]) => (
            <label key={n}>{t(fr, en)}<textarea name={n} rows={n === 'experiences' ? 7 : 3} maxLength={4000} defaultValue={form?.[n] || ''} required /></label>
          ))}
          <label className="case"><input type="checkbox" required />{t(
            "J'accepte que ces informations soient traitées par une IA (Google Gemini), enregistrées, et utilisées pour préparer et envoyer mes candidatures si je m'abonne.",
            'I agree that this information is processed by an AI (Google Gemini), stored, and used to prepare and send my applications if I subscribe.'
          )}</label>
          <button className="btn" disabled={attente}>{attente ? t('L’IA rédige (jusqu’à une minute)…', 'The AI is writing (up to a minute)…') : t('Générer mon CV et ma lettre', 'Generate my resume and cover letter')}</button>
        </form>
        {message && <p className="message">{message}</p>}
        {cv && (
          <>
            <div className="actions">
              <button className="btn sombre" onClick={() => imprimer('cv')}>{t('Télécharger le CV (PDF)', 'Download resume (PDF)')}</button>
              {lettre && <button className="btn" onClick={() => imprimer('lettre')}>{t('Télécharger la lettre (PDF)', 'Download cover letter (PDF)')}</button>}
            </div>
            <p className="petit">{t('Dans la fenêtre qui s’ouvre, choisissez « Enregistrer en PDF » et décochez « En-têtes et pieds de page ».', 'In the window that opens, choose “Save as PDF” and untick “Headers and footers”.')}</p>
            {!lettre && <p className="message">{t('Pour obtenir votre lettre de motivation, cliquez de nouveau sur « Générer ».', 'To get your cover letter, click “Generate” again.')}</p>}
          </>
        )}
      </div>

      {cv && form && (
        <article className="cv doc-cv">
          <h1>{form.prenom} {form.nom}</h1>
          <p>{cv.titre}</p>
          <p>{form.lieu} | {form.telephone} | {form.email}</p>
          <h2>{titres.profil}</h2><p>{cv.profil}</p>
          <h2>{titres.comp}</h2><ul>{cv.competences?.map((c, i) => <li key={i}>{c}</li>)}</ul>
          <h2>{titres.exp}</h2>
          {cv.experiences?.map((x, i) => (
            <div key={i}>
              <h3>{x.poste}</h3>
              <p>{[x.entreprise, x.lieu, x.dates].filter(Boolean).join(' | ')}</p>
              <ul>{x.realisations?.map((a, j) => <li key={j}>{a}</li>)}</ul>
            </div>
          ))}
          <h2>{titres.form}</h2><ul>{cv.formation?.map((c, i) => <li key={i}>{c}</li>)}</ul>
          <h2>{titres.lang}</h2><ul>{cv.langues?.map((c, i) => <li key={i}>{c}</li>)}</ul>
        </article>
      )}

      {lettre && form && (
        <article className="cv doc-lettre">
          <h1>{form.prenom} {form.nom}</h1>
          <p>{form.lieu} | {form.telephone} | {form.email}</p>
          <p>{new Date(cv.date).toLocaleDateString(titres.locale, { dateStyle: 'long', timeZone: 'UTC' })}</p>
          <p><strong>{titres.objet}{lettre.objet}</strong></p>
          <p>{lettre.salutation}</p>
          {lettre.paragraphes.map((x, i) => <p key={i}>{x}</p>)}
          <p>{lettre.politesse}</p>
          <p>{form.prenom} {form.nom}</p>
        </article>
      )}
    </>
  );
}
