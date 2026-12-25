// Optional recovery of missing WebP files. Normal builds use the committed assets.
import { mkdir, writeFile, readFile, rename } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';


const directory = fileURLToPath(new URL('../public/photos/', import.meta.url));
const photos = {
  atrium: '1497366754035-f200968a6e72',
  collaboration: '1521737711867-e3b97375f902',
  loft: '1497366858526-0766cadbe8fa',
  studioSpace: '1497366811353-6870744d04b2',
  tower: '1486406146926-c627a92ad1ab',
  teamwork: '1556761175-b413da4baf72',
  campus1: '1531123897727-8f129e1688ce',
  campus2: '1500648767791-00dcc994a43e',
  campus4: '1506794778202-cad84cf45f1d',
  campus5: '1534528741775-53994a69daeb',
  web: '1498050108023-c5249f4df085',
  data: '1551288049-bebda4e38f71',
  design: '1558655146-9f40138edfeb',
  finance: '1454165804606-c3d57bc86b40',
  events: '1540575467063-178a50c2df87',
  mobile: '1512941937669-90a1b58e7e9c',
  hardware: '1558494949-ef010cbdcc31',
  illustration: '1626785774573-4b799315345d',
  audit: '1554224155-6726b3ff858f',
  product: '1581291518857-4e27b48ff24e',
  hr: '1521791136064-7986c2920216',
  industrial: '1581092160562-40aa08e78837',
  analysis: '1611974789855-9c2a0a7236a3',
  people: '1551836022-d5d88e9218df',
  industry: '1581091226825-a6a2a5aee158',
  marketing: '1542744173-8e7e53415bb0',
  sales: '1556742049-0cfed4f6a45d',
  studio: '1553877522-43269d4ea984',
  team: '1522071820081-009f0129c71c',
  meeting: '1600880292203-757bb62b4baf',
};
await mkdir(directory, { recursive: true });
const available = [];
const webp = bytes => bytes.length > 1024 && bytes.toString('ascii', 0, 4) === 'RIFF' &&
  bytes.toString('ascii', 8, 12) === 'WEBP' && bytes.readUInt32LE(4) + 8 === bytes.length;
async function download([name, id]) {
  try {
    const dimensions = name.startsWith('campus') ? 'w=120&h=120&crop=faces'
      : ['atrium','collaboration','loft','studioSpace','tower','teamwork'].includes(name) ? 'w=780&h=640'
      : ['meeting','team'].includes(name) ? 'w=1280' : 'w=960';
    const file = directory + name + '.webp';
    const existing = await readFile(file).catch(() => null);
    if (!existing || !webp(existing)) {
      const url = 'https://images.unsplash.com/photo-' + id + '?fm=webp&fit=crop&' + dimensions + '&q=82';
      const response = await fetch(url, { signal: AbortSignal.timeout(12000) });
      if (!response.ok || !response.headers.get('content-type')?.startsWith('image/webp')) {
        throw Error('HTTP ' + response.status);
      }
      const bytes = Buffer.from(await response.arrayBuffer());
      if (!webp(bytes)) throw Error('Invalid WebP');
      await writeFile(file + '.part', bytes);
      await rename(file + '.part', file);
    }
    available.push(name);
  } catch (error) {
    console.warn('Photo ' + name + ' unavailable, using local artwork.', error.cause?.code || error.message);
  }
}
const jobs = Object.entries(photos);
for (let i = 0; i < jobs.length; i += 4) await Promise.all(jobs.slice(i, i + 4).map(download));
await writeFile(new URL('../lib/photos.json', import.meta.url), JSON.stringify(available.sort()) + '\n');
console.log('NexusIntern photos: ' + available.length + '/' + jobs.length);
