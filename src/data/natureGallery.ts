import alpineLakeImg from '../assets/images/nature_alpine_lake_1795939997293.webp';
import ancientForestImg from '../assets/images/nature_ancient_forest_1795939997409.webp';
import coastalCliffsImg from '../assets/images/nature_coastal_cliffs_1795939999125.webp';
import nordicAuroraImg from '../assets/images/nature_nordic_aurora_1795940000154.webp';
import meadowWildflowersImg from '../assets/images/nature_meadow_wildflowers_1795940000330.webp';
import canyonWaterfallImg from '../assets/images/nature_canyon_waterfall_1795940000171.webp';
import { NatureThemeId } from '../types/classroom';

export interface NatureThemeMeta {
  id: NatureThemeId;
  image: string;
  titleCa: string;
  titleEn: string;
  locationCa: string;
  locationEn: string;
  scrimClass: string;
}

export const NATURE_THEMES: NatureThemeMeta[] = [
  {
    id: 'alpine-lake',
    image: alpineLakeImg,
    titleCa: 'Estany Alpí a l’Alba',
    titleEn: 'Alpine Lake at Dawn',
    locationCa: 'Pirineus, Alta Muntanya',
    locationEn: 'Pyrenees High Peaks',
    scrimClass: 'from-slate-950/85 via-slate-950/45 to-slate-950/60',
  },
  {
    id: 'ancient-forest',
    image: ancientForestImg,
    titleCa: 'Fageda i Raigs de Sol',
    titleEn: 'Sunlit Ancient Forest',
    locationCa: 'Bosc de Boira i Molsa',
    locationEn: 'Moss & Mist Canopy',
    scrimClass: 'from-stone-950/85 via-emerald-950/45 to-stone-950/60',
  },
  {
    id: 'coastal-cliffs',
    image: coastalCliffsImg,
    titleCa: 'Penya-segats Mediterranis',
    titleEn: 'Mediterranean Sea Cliffs',
    locationCa: 'Costa Brava, Capvespre',
    locationEn: 'Golden Coastal Cove',
    scrimClass: 'from-slate-950/85 via-slate-900/45 to-slate-950/65',
  },
  {
    id: 'nordic-aurora',
    image: nordicAuroraImg,
    titleCa: 'Fiord sota l’Aurora',
    titleEn: 'Aurora Fjord Twilight',
    locationCa: 'Cel Estrellat del Nord',
    locationEn: 'Northern Starlight',
    scrimClass: 'from-slate-950/85 via-slate-950/40 to-slate-950/65',
  },
  {
    id: 'meadow-wildflowers',
    image: meadowWildflowersImg,
    titleCa: 'Prat de Flors Silvestres',
    titleEn: 'Highland Wildflower Meadow',
    locationCa: 'Vall Verda d’Alba',
    locationEn: 'Morning Valley Horizon',
    scrimClass: 'from-slate-950/85 via-slate-950/50 to-slate-950/60',
  },
  {
    id: 'canyon-waterfall',
    image: canyonWaterfallImg,
    titleCa: 'Salt d’Aigua i Basalt',
    titleEn: 'Basalt Canyon Waterfall',
    locationCa: 'Gorg d’Aigua Esmeralda',
    locationEn: 'Emerald Pool Cascade',
    scrimClass: 'from-slate-950/85 via-emerald-950/45 to-slate-950/65',
  },
];

export function getNatureTheme(id?: NatureThemeId): NatureThemeMeta {
  return NATURE_THEMES.find((t) => t.id === id) || NATURE_THEMES[0];
}
