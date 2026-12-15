// The Smith Dental range on the website: its own categories, read from the dental catalogue's chapters and sections
// (public/catalogue-pdfs/smith-dental.pdf), and every SD- product on a page of its own (no families: dental codes
// number the products on a printed page, not sizes of one instrument).
//
// `node scripts/catalog/dental-taxonomy.mjs` writes the SQL that places every dental product in the ERP
// (website_pages, website_families, website_page_specialties), classified by its printed page and name below.

// [type slug, label, [[subtype slug, label], ...]] in the order the website lists them.
export const DENTAL_TYPES = [
  ['dental-extraction-forceps', 'Extraction forceps', [
    ['english', 'English pattern'], ['anatomical', 'Anatomical grip'], ['children', "Children's pattern"],
    ['american', 'American pattern'], ['special', 'Root, third-molar & special forceps'],
  ]],
  ['dental-elevators', 'Root elevators & luxators', [
    ['root', 'Root elevators'], ['cross-bar', 'Cross-bar elevators (Winter, Barry)'], ['luxators', 'Luxators'],
  ]],
  ['dental-orthodontic', 'Orthodontic instruments', [
    ['wire-bending', 'Wire bending & forming pliers'], ['band-bracket', 'Band & bracket removing pliers'],
    ['contouring', 'Contouring & crimping pliers'], ['cutters', 'Distal end, ligature & wire cutters'],
    ['ligature', 'Ligature & separator instruments'], ['bracket', 'Bracket positioning & band seating'],
    ['measuring', 'Measuring instruments & turrets'], ['accessories', 'Pliers stands & face bows'],
  ]],
  ['dental-oral-surgery', 'Oral surgery & implantology', [
    ['rongeurs', 'Bone rongeurs'], ['osteotomes', 'Osteotomes, chisels & gouges'], ['bone-curettes', 'Bone curettes & files'],
    ['periosteal', 'Periosteal elevators & raspatories'], ['implantology', 'Implantology instruments'],
    ['trephines', 'Trephine drills & tissue punches'], ['hooks', 'Skin hooks, probes & self-retaining retractors'],
    ['suction', 'Suction tubes'],
  ]],
  ['dental-retractors', 'Mouth gags, retractors & tongue depressors', [
    ['mouth-gags', 'Mouth gags'], ['tongue', 'Tongue depressors & holding forceps'],
    ['cheek', 'Lip & cheek retractors'], ['tissue', 'Tissue & bone retractors'],
  ]],
  ['dental-scissors', 'Scissors', [
    ['operating', 'Operating scissors'], ['gum', 'Gum & serrated scissors'], ['suture', 'Suture & bandage scissors'],
    ['tc', 'Tungsten carbide & Super Cut scissors'], ['micro', 'Micro scissors'],
  ]],
  ['dental-forceps', 'Tweezers & forceps', [
    ['tweezers', 'Tweezers'], ['tissue', 'Dissecting & tissue forceps'], ['micro', 'Micro forceps'],
    ['haemostatic', 'Haemostatic forceps'], ['dressing', 'Dressing, sponge, splinter & towel forceps'],
  ]],
  ['dental-needle-holders', 'Needle holders', [
    ['standard', 'Needle holders'], ['tc', 'Tungsten carbide needle holders'], ['micro', 'Micro needle holders'],
  ]],
  ['dental-scalpels', 'Scalpels & blades', [
    ['standard', 'Scalpel blades & handles'], ['micro', 'Micro scalpels & blades'],
  ]],
  ['dental-diagnostic', 'Mirrors, explorers & probes', [
    ['mirrors', 'Mouth mirrors & mirror handles'], ['explorers', 'Explorers'], ['probes', 'Periodontal probes & explorer-probes'],
  ]],
  ['dental-periodontal', 'Scalers & periodontal instruments', [
    ['scalers', 'Scalers'], ['curettes', 'Gracey & universal curettes'],
    ['hoes', 'Hoes, chisels & gingivectomy knives'], ['handles', 'Instrument handles'],
  ]],
  ['dental-endodontic', 'Endodontic instruments', [
    ['explorers', 'Endodontic explorers & excavators'], ['pluggers', 'Pluggers & spreaders'],
    ['files', 'Hand files, reamers & rotary files'], ['surgical', 'Endodontic surgery instruments'],
    ['accessories', 'Endodontic boxes, tips & accessories'],
  ]],
  ['dental-restorative', 'Filling & restorative instruments', [
    ['filling', 'Filling instruments'], ['amalgam', 'Amalgam carriers, pluggers & condensers'],
    ['burnishers', 'Burnishers'], ['composite', 'Composite & plastic filling instruments'],
    ['excavators', 'Excavators'], ['carvers', 'Carvers & finishing knives'], ['mixing', 'Mixing slabs & dishes'],
  ]],
  ['dental-crown-bridge', 'Crown & bridge instruments', [
    ['removers', 'Crown & bridge removers'], ['pliers', 'Crown pliers, spreaders & grippers'],
    ['articulating', 'Articulating paper forceps'],
  ]],
  ['dental-rubber-dam', 'Rubber dam & matrix systems', [
    ['clamps', 'Rubber dam clamps'], ['instruments', 'Rubber dam forceps, punches & frames'],
    ['matrix', 'Matrix retainers & bands'],
  ]],
  ['dental-laboratory', 'Laboratory instruments', [
    ['wax', 'Wax carvers & wax knives'], ['spatulae', 'Cement spatulae & plaster knives'],
    ['tools', 'Laboratory tools, saws & cutters'], ['bowls', 'Mixing bowls, X-ray holders & bib chains'],
  ]],
  ['dental-syringes', 'Dental syringes', [
    ['cartridge', 'Cartridge syringes'], ['aspirating', 'Aspirating syringes'], ['intraligamental', 'Intraligamental syringes'],
  ]],
  ['dental-impression-trays', 'Impression trays', [
    ['partial', 'Partial trays for crown & bridge'], ['regular', 'Full-arch trays'], ['children', "Children's trays"],
    ['edentulous', 'Edentulous & anterior trays'], ['accessories', 'Impression accessories'],
  ]],
  ['dental-hollowware', 'Instrument trays, boxes & hollowware', [
    ['trays', 'Instrument trays & baskets'], ['boxes', 'Instrument & sterilizing boxes'], ['drums', 'Sterilizing drums'],
    ['bowls', 'Bowls, basins & kidney trays'], ['jars', 'Jars, spirit lamps & needle cases'],
    ['ward', 'Jugs, buckets, urinals & bed pans'],
  ]],
  ['dental-articulators', 'Articulators', []],
  ['dental-burs', 'Burs, stones & polishers', [
    ['diamond', 'Diamond burs'], ['carbide', 'Carbide & trimming burs'], ['polishing', 'Stones, polishers & brushes'],
    ['accessories', 'Bur holders, blocks & boxes'],
  ]],
];

// The printed page of a code: SD-<page>-<number>.
const pageOf = sku => Number(sku.split('-')[1]);
const between = (p, a, b) => p >= a && p <= b;

// [type, subtype] of one dental product, from its printed page and its name.
export function classifyDental(sku, name) {
  const p = pageOf(sku);
  const n = name.toLowerCase();
  const has = re => re.test(n);

  // Chapter 01 Extraction forceps (P-01 to P-20).
  if (between(p, 1, 5)) return ['dental-extraction-forceps', 'english'];
  if (between(p, 6, 7)) return ['dental-extraction-forceps', 'anatomical'];
  if (between(p, 8, 9)) return ['dental-extraction-forceps', 'children'];
  if (p === 10) return ['dental-extraction-forceps', 'special'];
  if (between(p, 11, 20)) return ['dental-extraction-forceps', 'american'];

  // Chapter 02 Orthodontic pliers (P-21 to P-31), bone rongeurs (P-32 to P-35).
  if (between(p, 21, 30)) {
    if (has(/cutter/)) return ['dental-orthodontic', 'cutters'];
    if (has(/bracket removing|banding/)) return ['dental-orthodontic', 'band-bracket'];
    if (has(/contouring|crimping/)) return ['dental-orthodontic', 'contouring'];
    if (has(/facebow/)) return ['dental-orthodontic', 'accessories'];
    return ['dental-orthodontic', 'wire-bending'];
  }
  if (p === 31) return ['dental-orthodontic', 'accessories'];
  if (between(p, 32, 35)) return ['dental-oral-surgery', 'rongeurs'];

  // Chapter 03 Elevators (P-36 to P-42).
  if (between(p, 36, 42)) {
    if (has(/luxator/)) return ['dental-elevators', 'luxators'];
    if (has(/winter|barry/)) return ['dental-elevators', 'cross-bar'];
    return ['dental-elevators', 'root'];
  }

  // Chapter 04 Scissors (P-43 to P-47).
  if (between(p, 43, 47)) {
    if (p === 47) return ['dental-scissors', 'micro'];
    if (p === 46) return ['dental-scissors', 'tc'];
    if (p === 45 || has(/gum/)) return ['dental-scissors', 'gum'];
    if (has(/suture|bandage/)) return ['dental-scissors', 'suture'];
    return ['dental-scissors', 'operating'];
  }

  // Chapter 05 Tweezers, forceps & needle holders (P-48 to P-56).
  if (between(p, 48, 52)) {
    if (has(/^tweezers/)) return ['dental-forceps', 'tweezers'];
    if (has(/^micro/)) return ['dental-forceps', 'micro'];
    if (has(/haemostatic/)) return ['dental-forceps', 'haemostatic'];
    if (has(/dressing|sponge|splinter|towel/)) return ['dental-forceps', 'dressing'];
    return ['dental-forceps', 'tissue'];
  }
  if (p === 53) return ['dental-needle-holders', 'standard'];
  if (p === 54) return ['dental-needle-holders', 'tc'];
  if (p === 55) return ['dental-needle-holders', has(/carbide/) ? 'tc' : 'standard'];
  if (p === 56) return has(/needle holder/) ? ['dental-needle-holders', 'micro'] : ['dental-forceps', 'micro'];

  // Chapter 06 Mouth gags & retractors (P-57 to P-66), implantology & oral surgery (P-67 to P-77).
  if (between(p, 57, 66)) {
    // P-63 to P-65 are mouth-gag systems: their tongue blades and frames are parts of the gag.
    if (p === 58 || has(/tongue holding/)) return ['dental-retractors', 'tongue'];
    if (has(/gag/)) return ['dental-retractors', 'mouth-gags'];
    if (p === 60 || has(/cheek|lip|minnesota|austin|simplex|kilner/)) return ['dental-retractors', 'cheek'];
    return ['dental-retractors', 'tissue'];
  }
  if (between(p, 67, 70)) {
    if (has(/bed pan/)) return ['dental-hollowware', 'ward'];
    if (has(/pocket marker/)) return ['dental-oral-surgery', 'implantology'];
    if (has(/elevator|raspator/)) return ['dental-oral-surgery', 'periosteal'];
    if (has(/bone pusher/)) return ['dental-oral-surgery', 'implantology'];
    return ['dental-oral-surgery', 'osteotomes'];
  }
  if (p === 71) return ['dental-oral-surgery', 'trephines'];
  if (p === 72) return has(/rongeur/) ? ['dental-oral-surgery', 'rongeurs'] : ['dental-oral-surgery', 'implantology'];
  if (p === 73) return has(/gingivectomy/) ? ['dental-periodontal', 'hoes'] : ['dental-oral-surgery', 'periosteal'];
  if (between(p, 74, 76)) return ['dental-oral-surgery', 'bone-curettes'];
  if (p === 77) {
    if (has(/suction/)) return ['dental-oral-surgery', 'suction'];
    if (has(/suture forceps/)) return ['dental-forceps', 'tissue'];
    return ['dental-oral-surgery', 'hooks'];
  }

  // Chapter 07 Mirrors, scalers & knives (P-78 to P-118).
  if (p === 78) return ['dental-diagnostic', 'mirrors'];
  if (p === 79) return ['dental-periodontal', 'handles'];
  if (p === 80) return ['dental-scalpels', 'standard'];
  if (p === 81) return has(/micro/) ? ['dental-scalpels', 'micro'] : ['dental-scalpels', 'standard'];
  if (between(p, 82, 84)) return ['dental-diagnostic', 'explorers'];
  if (between(p, 85, 86)) return ['dental-diagnostic', 'probes'];
  if (between(p, 87, 89)) return ['dental-periodontal', 'curettes'];
  if (p === 90) return has(/curette/) ? ['dental-periodontal', 'curettes'] : ['dental-periodontal', 'hoes'];
  if (between(p, 91, 94)) return ['dental-periodontal', 'scalers'];
  if (p === 95) return ['dental-endodontic', 'explorers'];
  if (p === 96) return ['dental-endodontic', 'pluggers'];
  if (p === 97) return has(/retractor/) ? ['dental-endodontic', 'surgical'] : ['dental-endodontic', 'pluggers'];
  if (p === 98) return has(/spreader/) ? ['dental-endodontic', 'pluggers'] : ['dental-endodontic', 'surgical'];
  if (p === 99) return ['dental-endodontic', 'surgical'];
  if (p === 100) return has(/burnisher/) ? ['dental-restorative', 'burnishers'] : ['dental-restorative', 'filling'];
  if (p === 101) return ['dental-restorative', 'filling'];
  if (p === 102) return has(/micro filling/) ? ['dental-restorative', 'filling'] : ['dental-restorative', 'amalgam'];
  if (between(p, 103, 104)) return ['dental-restorative', 'amalgam'];
  if (between(p, 105, 106)) return ['dental-restorative', 'burnishers'];
  if (between(p, 107, 109)) return ['dental-restorative', 'composite'];
  if (between(p, 110, 111)) return ['dental-restorative', 'excavators'];
  if (between(p, 112, 113)) return ['dental-restorative', 'carvers'];
  if (between(p, 114, 115) || p === 118) return ['dental-laboratory', 'wax'];
  if (between(p, 116, 117)) return ['dental-laboratory', 'spatulae'];

  // Chapter 08 Crown, ligature & laboratory instruments (P-119 to P-133).
  if (p === 119) return ['dental-crown-bridge', 'removers'];
  if (p === 120) {
    if (has(/remover/)) return ['dental-crown-bridge', 'removers'];
    if (has(/articulating/)) return ['dental-crown-bridge', 'articulating'];
    return ['dental-crown-bridge', 'pliers'];
  }
  if (p === 121) return has(/removing/) ? ['dental-crown-bridge', 'removers'] : ['dental-crown-bridge', 'pliers'];
  if (p === 122) return has(/matrix/) ? ['dental-rubber-dam', 'matrix'] : ['dental-rubber-dam', 'instruments'];
  if (p === 123) return has(/clamps,|clamps$/) && !has(/tray/) ? ['dental-rubber-dam', 'clamps'] : ['dental-rubber-dam', 'instruments'];
  if (p === 124) return has(/frame/) ? ['dental-rubber-dam', 'instruments'] : ['dental-rubber-dam', 'matrix'];
  if (between(p, 125, 126)) return ['dental-orthodontic', 'ligature'];
  if (p === 127) {
    if (has(/face bow/)) return ['dental-orthodontic', 'accessories'];
    if (has(/disc safety/)) return ['dental-burs', 'accessories'];
    return ['dental-orthodontic', 'ligature'];
  }
  if (p === 128) return ['dental-orthodontic', 'bracket'];
  if (p === 129) return has(/band|adhesive/) ? ['dental-orthodontic', 'bracket'] : ['dental-orthodontic', 'measuring'];
  if (between(p, 130, 131)) return ['dental-laboratory', 'tools'];
  if (p === 132) {
    if (has(/grinding/)) return ['dental-burs', 'polishing'];
    if (has(/bib chain/)) return ['dental-laboratory', 'bowls'];
    if (has(/wire cutting/)) return ['dental-laboratory', 'tools'];
    return ['dental-crown-bridge', 'pliers'];
  }
  if (p === 133) return has(/bur changer/) ? ['dental-burs', 'accessories'] : ['dental-laboratory', 'bowls'];

  // Chapter 09 Dental syringes (P-134 to P-138).
  if (between(p, 134, 138)) {
    if (has(/intraligament/)) return ['dental-syringes', 'intraligamental'];
    if (has(/aspirat/)) return ['dental-syringes', 'aspirating'];
    return ['dental-syringes', 'cartridge'];
  }

  // Chapter 10 Impression trays (P-139 to P-143).
  if (p === 139) return ['dental-impression-trays', 'partial'];
  if (p === 140) return ['dental-impression-trays', 'regular'];
  if (p === 141) return has(/children/) ? ['dental-impression-trays', 'children'] : ['dental-impression-trays', 'regular'];
  if (p === 142) return ['dental-impression-trays', 'edentulous'];
  if (p === 143) return ['dental-impression-trays', 'accessories'];

  // Chapter 11 Hollow ware (P-144 to P-154).
  if (between(p, 144, 145)) return ['dental-hollowware', 'trays'];
  if (p === 146) return ['dental-hollowware', 'boxes'];
  if (p === 147) return has(/thermometer jar/) ? ['dental-hollowware', 'jars'] : ['dental-hollowware', 'boxes'];
  if (p === 148) return has(/bur/) ? ['dental-burs', 'accessories'] : ['dental-hollowware', 'trays'];
  if (p === 149) {
    if (has(/endo|cotton holder|pumice/)) return ['dental-endodontic', 'accessories'];
    return ['dental-hollowware', 'boxes'];
  }
  if (p === 150) return has(/needle case/) ? ['dental-hollowware', 'jars'] : ['dental-hollowware', 'bowls'];
  if (p === 151) return ['dental-hollowware', 'bowls'];
  if (p === 152) return ['dental-hollowware', 'jars'];
  if (p === 153) return ['dental-hollowware', 'ward'];
  if (p === 154) return has(/drum/) ? ['dental-hollowware', 'drums'] : ['dental-hollowware', 'ward'];

  // Chapter 12 Articulators (P-155 to P-157).
  if (between(p, 155, 157)) return ['dental-articulators', null];

  // Chapter 13 Disposables & miscellaneous (P-158 to P-165).
  if (between(p, 158, 159)) return ['dental-burs', 'diamond'];
  if (p === 160) return ['dental-burs', 'carbide'];
  if (p === 161) return has(/file set/) ? ['dental-endodontic', 'files'] : ['dental-burs', 'polishing'];
  if (p === 162) return has(/spreader/) ? ['dental-endodontic', 'pluggers'] : ['dental-endodontic', 'files'];
  if (p === 163) return has(/ultrasonic/) ? ['dental-endodontic', 'accessories'] : ['dental-endodontic', 'files'];
  if (p === 164) {
    if (has(/plugger/)) return ['dental-endodontic', 'pluggers'];
    if (has(/dycal|applicator/)) return ['dental-restorative', 'composite'];
    if (has(/hatchet/)) return ['dental-restorative', 'excavators'];
    if (has(/cord packer/)) return ['dental-impression-trays', 'accessories'];
    return ['dental-endodontic', 'accessories'];
  }
  if (p === 165) {
    if (has(/excavator/)) return ['dental-restorative', 'excavators'];
    if (has(/bur block/)) return ['dental-burs', 'accessories'];
    return ['dental-restorative', 'mixing'];
  }
  return null;
}

// Writes the SQL: `node scripts/catalog/dental-taxonomy.mjs public/catalog/variants/SD.json > out.sql`. Products are
// placed by runs of consecutive codes (byte order, as `collate "C"` sorts them) sharing a category, and every page
// takes its product's ERP name.
if (process.argv[1] && (await import('node:path')).resolve(process.argv[1]) === (await import('node:url')).fileURLToPath(import.meta.url)) {
  const fs = await import('node:fs');
  const rows = JSON.parse(fs.readFileSync(process.argv[2], 'utf8')).sort((a, b) => (a[0] < b[0] ? -1 : 1));
  const q = s => (s === null ? 'null' : `'${String(s).replace(/'/g, "''")}'`);
  const runs = [];
  for (const [sku, name] of rows) {
    const c = classifyDental(sku, name);
    if (!c) throw new Error(`Not classified: ${sku} ${name}`);
    const last = runs.at(-1);
    if (last && last[2] === c[0] && last[3] === c[1]) last[1] = sku;
    else runs.push([sku, sku, ...c]);
  }
  const out = [
    `-- Generated by scripts/catalog/dental-taxonomy.mjs: ${rows.length} dental products in ${runs.length} runs.`,
    `insert into public.website_types (slug, label, sort) values`,
    DENTAL_TYPES.map(([slug, label], i) => `  (${q(slug)}, ${q(label)}, ${500 + i})`).join(',\n'),
    `on conflict (slug) do update set label = excluded.label, sort = excluded.sort;`,
    `insert into public.website_subtypes (type_slug, slug, label, sort) values`,
    DENTAL_TYPES.flatMap(([type, , list]) => list.map(([slug, label], i) => `  (${q(type)}, ${q(slug)}, ${q(label)}, ${i + 1})`)).join(',\n'),
    `on conflict (type_slug, slug) do update set label = excluded.label, sort = excluded.sort;`,
    `create temp table dental_runs (first_code text, last_code text, type_slug text, subtype_slug text) on commit drop;`,
    `insert into dental_runs values\n${runs.map(r => `  (${r.map(q).join(', ')})`).join(',\n')};`,
    `create temp table dental_placed on commit drop as
  select distinct on (p.code) p.code, p.name, r.type_slug, r.subtype_slug
    from public.products p
    join public.catalogue_sources s on s.id = p.source_id and s.is_own
    join dental_runs r on (p.code collate "C") >= (r.first_code collate "C") and (p.code collate "C") <= (r.last_code collate "C")
   where p.status = 'active' and p.code ~ '^SD-\\d{2,3}-\\d+(-\\d+)?$'
   order by p.code, r.first_code;`,
    `insert into public.website_pages (code, name, type_slug, subtype_slug, visible)
  select code, name, type_slug, subtype_slug, true from dental_placed;`,
    `insert into public.website_families (family_code, page_code) select code, code from dental_placed;`,
    `insert into public.website_page_specialties (page_code, specialty_slug, is_main) select code, 'dental', true from dental_placed;`,
  ];
  process.stdout.write(`${out.join('\n')}\n`);
}
