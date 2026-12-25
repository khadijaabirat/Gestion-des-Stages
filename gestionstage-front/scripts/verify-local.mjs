// node scripts/verify-local.mjs [URL du site] [URL de l'API Laravel]
// Contrôle en lecture seule sur une instance locale contenant les données de démonstration.
import assert from 'node:assert/strict';
import { readFile, readdir } from 'node:fs/promises';

const site = new URL(process.argv[2] || 'http://localhost:3000');
const api = new URL(process.argv[3] || 'http://localhost:8010/api/');
const photos = JSON.parse(await readFile(new URL('../lib/photos.json', import.meta.url)));

async function request(url, type) {
  const response = await fetch(url, { signal: AbortSignal.timeout(15000), redirect: 'manual' });
  assert.equal(response.status, 200, url + ' HTTP ' + response.status);
  assert.ok(response.headers.get('content-type')?.includes(type), url + ' type inattendu');
  return response;
}

async function page(path) {
  const html = await (await request(new URL(path, site), 'text/html')).text();
  const content = html.replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, '');
  assert.match(content, /<html[^>]+lang="fr"/, path);
  assert.match(content, /<title>[^<]+<\/title>/, path);
  assert.equal(content.match(/<h1\b/g)?.length, 1, path + ' titre principal');
  return content;
}

const data = await (await request(new URL('home/data', api), 'application/json')).json();
assert.ok(data.recent_offres?.length, 'Aucune offre récente à vérifier');
const home = await page('/');
assert.ok(home.includes('id="parcours"') && home.includes('Voir la démo'), 'Accueil d’origine absent du serveur');
// L'accueil et le catalogue présentent les mêmes partenaires, y compris après filtrage.
const aliases = new Map([
  ['Heidenreich-Bartell', 'AtlasTech'], ['Dare-Hegmann', 'NexaLabs'],
  ['Howell-Altenwerth', 'MarocCloud'], ['Leuschke-Mraz', 'Zenith Data'],
  ['Schinner and Sons', 'Veloce Digital'],
]);
const labels = home.replace(/<!--.*?-->/gs, '');
assert.match(labels, /Explorer les offres/);
assert.doesNotMatch(labels, /Explorer les rôles|>psychology<|>model_training<|>forum<|sa filiere|10 étudiants inscrits/);
assert.match(labels, /sa filière/);
assert.match(home, /class="skip-link sr-only focus:not-sr-only" href="#contenu"/);
assert.match(home, /id="intro-heading"[^>]*><span[^>]*>Accélérez votre ascension <\/span><em[^>]*>professionnelle\.<\/em>/);
for (const role of ['etudiant', 'entreprise']) {
  assert.ok(home.includes('href="/register?role=' + role + '"'), 'Lien d’inscription ' + role);
}
// Les copies nécessaires à chaque boucle sont masquées aux technologies d’assistance.
for (const track of ['partners', 'testimonials']) {
  const start = home.indexOf('id="' + track + '-track"');
  assert.notEqual(start, -1, 'Bande absente ' + track);
  const section = home.slice(start, home.indexOf('</section>', start));
  const groups = section.split(/<div class="[^"]+" aria-hidden="true">/);
  assert.ok(groups.length > 1, 'Copie non masquée ' + track);
  if (track === 'testimonials') {
    assert.equal((groups[0].match(/<blockquote\b/g) ?? []).length, 6);
    assert.equal((section.match(/<blockquote\b/g) ?? []).length, 12);
    assert.match(section, /aria-label="Témoignage précédent"/);
    assert.match(section, /aria-label="Témoignage suivant"/);
  } else {
    const repeated = section.slice(groups[0].length).match(/<a\b[^>]*>/g) ?? [];
    assert.equal(repeated.length, data.partners.length);
    assert.ok(repeated.every(tag => /tabindex="-1"/i.test(tag)), 'Lien dupliqué accessible au clavier');
  }
}
const counters = [...labels.matchAll(/<dd><span class="sr-only">([^<]+)<\/span><span aria-hidden="true">([^<]+)<\/span><\/dd>/g)];
assert.equal(counters.length, 3);
assert.ok(counters.every(([, spoken, printed]) => spoken === printed));
if (data.stats.offres > 1) assert.ok(labels.includes('Voir les ' + data.stats.offres + ' offres'));
if (data.stats.taux_reussite === 0 && data.cities.length) {
  assert.doesNotMatch(labels, /Taux de réussite des recrutements/);
  assert.ok(labels.includes('Des stages dans ' + data.cities.length + ' ville'));
}
for (const { nom } of data.partners) {
  const alias = aliases.get(nom);
  if (!alias) continue;
  assert.ok(home.includes(alias) && !home.includes(nom), 'Alias absent sur l’accueil pour ' + alias);
  const results = await page('/offres?q=' + encodeURIComponent(alias));
  const response = await request(new URL('offres-stage?search=' + encodeURIComponent(nom), api), 'application/json');
  const { data: offers } = await response.json();
  const found = [...results.matchAll(/href="\/offres\/(\d+)(?:\?[^"]*)?"/g)].map(match => Number(match[1]));
  assert.deepEqual([...new Set(found)], offers.map(offer => offer.id), 'Recherche par nom de partenaire ' + alias);
  assert.ok(results.includes(alias) && !results.includes(nom), 'Nom incohérent dans le catalogue pour ' + alias);
}
for (const { id } of data.recent_offres.slice(0, 6)) {
  assert.ok(home.includes('href="/offres/' + id + '"'), 'Offre manquante ' + id);
}
const paths = ['/faq', '/informations', '/entreprises-info', '/offres', '/register', '/login'];
for (const path of paths) await page(path);
// Chaque lien doit aussi fonctionner sur un chargement direct de la page.
const city = data.cities?.[0]?.localisation;
const queries = ['sort=date_debut', 'q=React', 'duree=6'];
if (city) queries.push('localisation=' + encodeURIComponent(city));
if (data.stats.offres > 10) queries.push('page=2&sort=date_debut');

for (const query of queries) {
  const apiQuery = query.replace(/^q=/, 'search=');
  const url = new URL('offres-stage?' + apiQuery, api);
  const result = await (await request(url, 'application/json')).json();
  const html = await page('/offres?' + query);
  const links = [...html.matchAll(/href="\/offres\/(\d+)(?:\?[^"]*)?"/g)];
  const order = [...new Set(links.map(link => Number(link[1])))];
  assert.deepEqual(order, result.data.map(offer => offer.id), 'Résultats de ' + query);
}

const ids = new Set();
let last = 1;
for (let n = 1; n <= last; n++) {
  const url = new URL('offres-stage?page=' + n, api);
  const result = await (await request(url, 'application/json')).json();
  last = result.meta.last_page;
  for (const offer of result.data) {
    const detail = await page('/offres/' + offer.id);
    const heading = detail.match(/<h1\b[^>]*>(.*?)<\/h1>/s)?.[1];
    const title = offer.titre.replaceAll('&', '&amp;').replaceAll('<', '&lt;')
      .replaceAll('>', '&gt;').replaceAll('"', '&quot;').replaceAll("'", '&#x27;');
    assert.equal(heading, title, 'Offre ' + offer.id);
    const alias = aliases.get(offer.entreprise?.nom);
    if (alias) assert.ok(detail.includes(alias) && !detail.includes(offer.entreprise.nom), 'Entreprise de l’offre ' + offer.id);
    ids.add(offer.id);
  }
  if (n === last) assert.equal(ids.size, result.meta.total, 'Pagination des offres');
}
for (const name of photos) {
  const url = new URL('/photos/' + name + '.webp', site);
  const image = Buffer.from(await (await request(url, 'image/webp')).arrayBuffer());
  assert.equal(image.toString('ascii', 8, 12), 'WEBP', url.href);
}
const privatePages = (await readdir(new URL('../app/', import.meta.url), { recursive: true }))
  .map(file => file.replaceAll('\\', '/'))
  .filter(file => /^(admin|entreprise|etudiant)\/.*\/page\.tsx$/.test(file));
for (const file of privatePages) {
  const path = file.replace('/page.tsx', '').replaceAll('[id]', String(data.recent_offres[0].id));
  const r = await fetch(new URL('/' + path, site), {
    redirect: 'manual', signal: AbortSignal.timeout(15000),
  });
  assert.ok([302, 307, 308].includes(r.status), 'Accès anonyme à ' + path);
  assert.equal(new URL(r.headers.get('location'), site).pathname, '/login', path);
  await r.body?.cancel();
}
console.log(queries.length, 'filtres et pages du catalogue vérifiés,', privatePages.length, 'routes privées vérifiées sans session.');
console.log(site.origin, '—', paths.length + 1, 'pages publiques,', ids.size, 'offres et', photos.length, 'photographies vérifiées.');
