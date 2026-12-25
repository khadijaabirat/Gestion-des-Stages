// The same subject always selects the same photograph, regardless of pagination.
export const subjects = [
  ['mobile', /mobile|android|ios\b/],
  ['hardware', /support informatique|réseau|système|infrastructure/],
  ['illustration', /graphique|illustration/],
  ['audit', /audit/],
  ['product', /product design|ui\/ux|expérience utilisateur/],
  ['hr', /recrutement/],
  ['industrial', /design industriel|architecture/],
  ['analysis', /analyse financière|marchés financiers/],
  ['web', /dévelop|logiciel|react|laravel|code|programm|mobile|informatique/],
  ['data', /données|data|statisti|analytique|business intelligence/],
  ['design', /design|graphique|ux|ui\/|artistique/],
  ['finance', /finance|financi|comptab|audit|gestion|contrôle/],
  ['events', /événement|conférence/],
  ['people', /humaines|recrut|talent|\brh\b/],
  ['industry', /industri|ingénie|mécani|procédé|usine/],
  ['marketing', /marketing|communication|contenu|médias/],
  ['sales', /commercial|vente|commerce/],
] as const;

export type Subject = typeof subjects[number][0] | 'studio' | 'team' | 'meeting';

export function subjectFor(title: string): Subject {
  const text = title.toLocaleLowerCase('fr');
  return subjects.find(([, pattern]) => pattern.test(text))?.[0] ?? 'studio';
}
