export const PLANS = {
  basic: { nom: 'Basic', prix: 3500, quota: 15,
    avantages: ['15 candidatures par mois', 'CV et lettre de motivation canadiens', 'Suivi des entreprises contactées'],
    avantagesEn: ['15 applications per month', 'Canadian resume and cover letter', 'Tracking of contacted companies'] },
  premium: { nom: 'Premium', prix: 8000, quota: 50,
    avantages: ['50 candidatures par mois', 'Priorité aux Communautés Rurales', 'Candidatures spontanées ciblées'],
    avantagesEn: ['50 applications per month', 'Rural Communities priority', 'Targeted unsolicited applications'] },
  vip: { nom: 'VIP', prix: 15000, quota: null,
    avantages: ['Candidatures illimitées', 'Alertes prioritaires', 'Tous les avantages Premium'],
    avantagesEn: ['Unlimited applications', 'Priority alerts', 'All Premium benefits'] },
};
