const image = (name: string) => `/images/studio-projects/${name}`;
const project = (name: string) => image(`${name}.webp`);
const sourcePhoto = (name: string) => image(`${name}.jpg`);

const portfolioImages: Record<string, { primary: string; secondary?: string }> = {
  "terracotta-tropical-facade": { primary: project("rumah-novi-1"), secondary: project("rumah-novi-2") },
  "timber-tropical-home": { primary: project("gate-7a-1"), secondary: project("gate-7a-2") },
  "calm-living-space": { primary: project("interior-bupati"), secondary: project("kamar-tidur") },
  "material-and-rhythm": { primary: project("uncu-caffe-interior"), secondary: project("caffe-container") },
  "classic-tropical-villa": { primary: sourcePhoto("wahana-maisa") },
  "family-floor-plan": { primary: project("denah-3d") },
  "architectural-massing-study": { primary: project("rumah-riki") },
  "garden-framed-modern-home": { primary: project("genery-residence-70"), secondary: project("genery-residence-75") },
  "evening-home-visual": { primary: project("villa-kebun-teh") },
};

export const siteImages = {
  hero: project("rumah-bu-yola"),
  homeProjects: [project("rumah-bu-deni"), project("majoelo-tw"), project("villa-kebun-teh")],
  benefits: {
    premium: sourcePhoto("pilar-type-110"),
    compact: sourcePhoto("rumah-type-45"),
    style: sourcePhoto("pilar-type-97"),
    redesign: project("interior-exo"),
    threeD: sourcePhoto("rumah-gusfitri-3"),
    buildable: sourcePhoto("pilar-type-73"),
    process: project("mini-aula-polda"),
    guidance: sourcePhoto("mutia-raihan"),
  },
  gallery: [
    project("rumah-novi-1"),
    project("gate-7a-2"),
    project("interior-bupati"),
    project("uncu-caffe-interior"),
    project("majoelo-tw"),
    project("denah-3d"),
    project("rumah-riki"),
    project("genery-residence-70"),
    project("caffe-container"),
  ],
  portfolio: portfolioImages,
  servicesHero: project("tic-bukittinggi"),
  services: {
    architecture: project("rumah-bu-yola"),
    interior: project("interior-exo"),
    renovation: project("rumah-novi-2"),
    construction: project("rumah-gusfitri-2"),
  },
  pbg: project("dbs"),
  pricing: {
    hero: project("rumah-bu-deni"),
    floorPlan: project("denah-3d"),
    model: project("rumah-riki"),
    exterior: project("genery-residence-75"),
    final: project("villa-kebun-teh"),
  },
  testimonials: [
    project("rumah-gusfitri-1"),
    project("rumah-bu-yola"),
    project("gate-7a-1"),
    project("interior-bupati"),
    project("caffe-container"),
  ],
  contact: project("rumah-bu-deni"),
  admin: {
    featured: project("genery-residence-75"),
    interior: project("interior-exo"),
    garden: project("rumah-gusfitri-1"),
  },
} as const;
