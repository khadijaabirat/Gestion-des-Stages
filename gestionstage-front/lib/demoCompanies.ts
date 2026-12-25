// Only the public presentation changes. Laravel keeps the original names and identifiers.
const aliases = new Map([
  ['Heidenreich-Bartell', 'AtlasTech'],
  ['Dare-Hegmann', 'NexaLabs'],
  ['Howell-Altenwerth', 'MarocCloud'],
  ['Leuschke-Mraz', 'Zenith Data'],
  ['Schinner and Sons', 'Veloce Digital'],
]);

const originals = new Map(Array.from(aliases, ([original, alias]) => [alias.toLowerCase(), original] as const));

export function demoCompanyName(name: string): string {
  return aliases.get(name) ?? name;
}

export function companySearchTerm(term: string): string {
  return originals.get(term.trim().toLowerCase()) ?? term;
}
