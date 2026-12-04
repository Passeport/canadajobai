import './globals.css';
import Cadre from './cadre';

export const metadata = {
  title: 'CanadaJobAI — CV canadien et lettre de motivation',
  description: 'Pour les candidats en Afrique qui cherchent un emploi au Canada.',
};

export default function Layout({ children }) {
  return (
    <html lang="fr">
      <body>
        <Cadre>{children}</Cadre>
      </body>
    </html>
  );
}
