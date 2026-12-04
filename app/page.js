'use client';
import Link from 'next/link';
import { useLangue } from '../lib/langue';
import { PLANS } from '../lib/plans';

export default function Accueil() {
  const { t } = useLangue();
  return (
    <>
      <section className="hero">
        <h1>{t("Votre recherche d'emploi au Canada, depuis l'Afrique 🍁", "Your job search in Canada, from Africa 🍁")}</h1>
        <p>{t("Un CV au format canadien rédigé avec l'IA, puis une double approche : les offres officielles et le marché caché.", "An AI-written Canadian resume and cover letter, then a two-track approach: official job offers and the hidden market.")}</p>
        <Link href="/cv" className="btn">{t("Créer mon CV Canadien gratuitement", "Create my Canadian resume for free")}</Link>
      </section>

      <h2>{t("Notre double approche", "Our two-track approach")}</h2>
      <div className="grille">
        <div className="carte">
          <h3>{t("1. Priorité : les offres ouvertes aux étrangers", "1. Priority: jobs open to foreign workers")}</h3>
          <p>{t("Nous ciblons d'abord les offres des 14 communautés rurales participantes (programme permanent à partir du 1er janvier 2027, avec des employeurs désignés) et les offres liées à une EIMT.", "We first target jobs in the 14 participating rural communities (permanent program from January 1, 2027, with designated employers) and jobs backed by an LMIA.")}</p>
        </div>
        <div className="carte">
          <h3>{t("2. Le marché caché : candidatures spontanées", "2. The hidden market: unsolicited applications")}</h3>
          <p>{t("Nous identifions aussi des entreprises actives dans votre secteur et votre région, même sans offre publiée, pour leur adresser une candidature sur mesure.", "We also identify companies active in your sector and region, even without a posted job, and send them a tailored application.")}</p>
        </div>
      </div>

      <h2>{t("Comment ça marche", "How it works")}</h2>
      <div className="grille">
        <div className="carte"><h3>{t("Étape 1", "Step 1")}</h3><p>{t("Vous créez votre compte, votre CV canadien et votre lettre de motivation.", "You create your account, your Canadian resume and your cover letter.")}</p></div>
        <div className="carte"><h3>{t("Étape 2", "Step 2")}</h3><p>{t("Vous activez un abonnement par Mobile Money.", "You activate a subscription with Mobile Money.")}</p></div>
        <div className="carte"><h3>{t("Étape 3", "Step 3")}</h3><p>{t("Notre équipe prépare vos candidatures et vous suivez chaque entreprise contactée dans votre espace.", "Our team prepares your applications and you track every contacted company in your account.")}</p></div>
      </div>

      <h2>{t("Les 14 communautés rurales", "The 14 rural communities")}</h2>
      <div className="carte">{t("Pictou County (N.-É.) · North Bay, Sudbury, Timmins, Sault Ste. Marie, Thunder Bay (Ontario) · Steinbach, Altona/Rhineland, Brandon (Manitoba) · Moose Jaw (Saskatchewan) · Claresholm (Alberta) · West Kootenay, North Okanagan Shuswap, Peace Liard (C.-B.)", "Pictou County (N.S.) · North Bay, Sudbury, Timmins, Sault Ste. Marie, Thunder Bay (Ontario) · Steinbach, Altona/Rhineland, Brandon (Manitoba) · Moose Jaw (Saskatchewan) · Claresholm (Alberta) · West Kootenay, North Okanagan Shuswap, Peace Liard (B.C.)")}</div>

      <h2>{t("Abonnements mensuels", "Monthly plans")}</h2>
      <div className="grille">
        {Object.entries(PLANS).map(([id, p]) => (
          <div className="carte" key={id}>
            <h3>{p.nom}</h3>
            <div className="prix">{p.prix.toLocaleString(t('fr-FR', 'en-US'))} FCFA<span className="petit"> / {t('mois', 'month')}</span></div>
            <ul>{t(p.avantages, p.avantagesEn).map((a) => <li key={a}>{a}</li>)}</ul>
            <Link href="/tableau-de-bord" className="btn sombre">{t("Choisir", "Choose")}</Link>
          </div>
        ))}
      </div>
      <p className="petit">{t("Aucun emploi, entretien, EIMT ou visa n'est garanti.", "No job, interview, LMIA or visa is guaranteed.")}</p>
    </>
  );
}
