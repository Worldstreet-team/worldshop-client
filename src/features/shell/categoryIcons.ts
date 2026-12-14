import {
  BookIcon, BriefcaseIcon, CarIcon, FitnessIcon, FashionIcon, HeadphonesIcon, HomeIcon, HouseIcon, LaptopIcon, LeafIcon, SmartphoneIcon, BeautyIcon, PlaneIcon, ShoppingBagIcon, SofaIcon, TagIcon, AppliancesIcon,
} from '@worldstreet/icons';

const RULES: ReadonlyArray<readonly [RegExp, typeof TagIcon]> = [
  [/phone|tablet|mobile/, SmartphoneIcon],
  [/computer|laptop/, LaptopIcon],
  [/electronic|gadget|audio|tv/, HeadphonesIcon],
  [/appliance/, AppliancesIcon],
  [/furniture/, SofaIcon],
  [/sport|fitness/, FitnessIcon],
  [/book|media/, BookIcon],
  [/kitchen|home/, HomeIcon],
  [/fashion|cloth|wear|shoe/, FashionIcon],
  [/beauty|health|personal|cosmetic/, BeautyIcon],
  [/motorcycle|bike|vehicle|car|auto|motor/, CarIcon],
  [/propert|estate|land|house/, HouseIcon],
  [/food|agric|farm|grocer/, LeafIcon],
  [/service|repair|professional|business/, BriefcaseIcon],
  [/travel|flight|tour/, PlaneIcon],
  [/bag|accessor|jewel|watch/, ShoppingBagIcon],
];

export function categoryIcon(id: string) {
  const words = id.split('-');
  return RULES.find(([re]) => words.some((w) => w.search(re) === 0))?.[1] ?? TagIcon;
}
