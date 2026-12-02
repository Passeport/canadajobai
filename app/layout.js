import './globals.css';
import Link from 'next/link';

export const metadata = {
  title: 'CanadaJobAI — CV canadien et aide à la recherche d’emploi',
  description: 'Pour les candidats en Afrique qui cherchent un emploi au Canada.',
};

export default function Layout({ children }) {
  return (
    <html lang="fr">
      <body>
        <header className="barre">
          <Link href="/" className="logo">Canada<span>Job</span>AI</Link>
          <nav>
            <Link href="/cv">Créer mon CV</Link>
            <Link href="/tableau-de-bord">Mon espace</Link>
            <Link href="/connexion">Connexion</Link>
          </nav>
        </header>
        <main>{children}</main>
        <footer>
          <p>Service d&apos;optimisation de CV et d&apos;aide à la recherche d&apos;emploi par IA. Nous ne sommes pas un cabinet d&apos;immigration et ne garantissons pas l&apos;obtention d&apos;un visa.</p>
          <p>© CanadaJobAI — Site indépendant, non affilié au gouvernement du Canada.</p>
        </footer>
      </body>
    </html>
  );
}
