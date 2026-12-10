const project = (name: string) => `/images/studio-projects/${name}.webp`;

const portfolioImages: Record<string, { primary: string; secondary?: string }> = {
  "terracotta-tropical-facade": { primary: project("rumah-novi-1"), secondary: project("rumah-novi-2") },
  "timber-tropical-home": { primary: project("gate-7a-1"), secondary: project("gate-7a-2") },
  "calm-living-space": { primary: project("interior-bupati"), secondary: project("kamar-tidur") },
  "material-and-rhythm": { primary: project("uncu-caffe-interior"), secondary: project("caffe-container") },
  "classic-tropical-villa": { primary: project("rumah-bu-yola") },
  "family-floor-plan": { primary: project("denah-3d") },
  "architectural-massing-study": { primary: project("rumah-riki") },
  "garden-framed-modern-home": { primary: project("genery-residence-70"), secondary: project("genery-residence-75") },
  "evening-home-visual": { primary: project("villa-kebun-teh") },
};

export const siteImages = {
  hero: project("rumah-bu-yola"),
  homeProjects: [project("rumah-bu-yola"), project("rumah-gusfitri-1"), project("genery-residence-75")],
  benefits: {
    premium: project("rumah-bu-yola"),
    compact: project("genery-residence-70"),
    style: project("gate-7a-1"),
    redesign: project("rumah-novi-1"),
    threeD: project("rumah-riki"),
    buildable: project("rumah-pak-junaidi"),
    process: project("mini-aula-polda"),
    guidance: project("villa-kebun-teh"),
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
