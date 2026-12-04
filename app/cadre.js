'use client';
import Link from 'next/link';
import { FournisseurLangue, useLangue } from '../lib/langue';

function Contenu({ children }) {
  const { langue, changer, t } = useLangue();
  return (
    <>
      <header className="barre">
        <Link href="/" className="logo">Canada<span>Job</span>AI</Link>
        <nav>
          <Link href="/cv">{t('Créer mon CV', 'Create my resume')}</Link>
          <Link href="/tableau-de-bord">{t('Mon espace', 'My account')}</Link>
          <Link href="/connexion">{t('Connexion', 'Sign in')}</Link>
          <span className="langues">
            {['fr', 'en'].map((l) => (
              <button key={l} type="button" aria-pressed={langue === l} onClick={() => changer(l)}>{l.toUpperCase()}</button>
            ))}
          </span>
        </nav>
      </header>
      <main>{children}</main>
      <footer>
        <p>{t(
          "Service d'optimisation de CV et d'aide à la recherche d'emploi par IA. Nous ne sommes pas un cabinet d'immigration et ne garantissons pas l'obtention d'un visa.",
          'AI-powered resume optimization and job search assistance service. We are not an immigration firm and do not guarantee that you will obtain a visa.'
        )}</p>
        <p>© CanadaJobAI — {t('Site indépendant, non affilié au gouvernement du Canada.', 'Independent website, not affiliated with the Government of Canada.')}</p>
      </footer>
    </>
  );
}

export default function Cadre({ children }) {
  return <FournisseurLangue><Contenu>{children}</Contenu></FournisseurLangue>;
}
