import Link from 'next/link';
import { PLANS } from '../lib/plans';

export default function Accueil() {
  return (
    <>
      <section className="hero">
        <h1>Votre recherche d&apos;emploi au Canada, depuis l&apos;Afrique 🍁</h1>
        <p>Un CV au format canadien rédigé avec l&apos;IA, puis une double approche : les offres officielles et le marché caché.</p>
        <Link href="/cv" className="btn">Créer mon CV Canadien gratuitement</Link>
      </section>

      <h2>Notre double approche</h2>
      <div className="grille">
        <div className="carte">
          <h3>1. Priorité : les offres ouvertes aux étrangers</h3>
          <p>Nous ciblons d&apos;abord les offres des 14 communautés rurales participantes (programme permanent à partir du 1er janvier 2027, avec des employeurs désignés) et les offres liées à une EIMT.</p>
        </div>
        <div className="carte">
          <h3>2. Le marché caché : candidatures spontanées</h3>
          <p>Nous identifions aussi des entreprises actives dans votre secteur et votre région, même sans offre publiée, pour leur adresser une candidature sur mesure.</p>
        </div>
      </div>

      <h2>Comment ça marche</h2>
      <div className="grille">
        <div className="carte"><h3>Étape 1</h3><p>Vous créez votre compte et votre CV canadien.</p></div>
        <div className="carte"><h3>Étape 2</h3><p>Vous activez un abonnement par Mobile Money.</p></div>
        <div className="carte"><h3>Étape 3</h3><p>Notre équipe prépare vos candidatures et vous suivez chaque entreprise contactée dans votre espace.</p></div>
      </div>

      <h2>Les 14 communautés rurales</h2>
      <div className="carte">Pictou County (N.-É.) · North Bay, Sudbury, Timmins, Sault Ste. Marie, Thunder Bay (Ontario) · Steinbach, Altona/Rhineland, Brandon (Manitoba) · Moose Jaw (Saskatchewan) · Claresholm (Alberta) · West Kootenay, North Okanagan Shuswap, Peace Liard (C.-B.)</div>

      <h2>Abonnements mensuels</h2>
      <div className="grille">
        {Object.entries(PLANS).map(([id, p]) => (
          <div className="carte" key={id}>
            <h3>{p.nom}</h3>
            <div className="prix">{p.prix.toLocaleString('fr-FR')} FCFA<span className="petit"> / mois</span></div>
            <ul>{p.avantages.map((a) => <li key={a}>{a}</li>)}</ul>
            <Link href="/tableau-de-bord" className="btn sombre">Choisir</Link>
          </div>
        ))}
      </div>
      <p className="petit">Aucun emploi, entretien, EIMT ou visa n&apos;est garanti.</p>
    </>
  );
}
