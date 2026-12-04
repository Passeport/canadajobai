// La première valeur est enregistrée dans la base : ne la modifiez pas
export const REGIONS = [
  ['Tout le Canada', 'All of Canada'],
  ['Communautés Rurales', 'Rural Communities'],
  ['Québec', 'Quebec'],
  ['Ontario', 'Ontario'],
  ['Manitoba', 'Manitoba'],
  ['Saskatchewan', 'Saskatchewan'],
  ['Alberta', 'Alberta'],
  ['Colombie-Britannique', 'British Columbia'],
  ['Provinces de l’Atlantique', 'Atlantic Provinces'],
];

// Québec = français. Communautés rurales et autres choix = anglais.
export const langueDuCv = (region) => (region === 'Québec' ? 'Français' : 'Anglais');
