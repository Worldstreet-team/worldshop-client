import {
  Book, Briefcase, Car, Dumbbell, Hanger, Headphones, Home, House, Laptop, Leaf, Mobile, Perfume, Plane, ShoppingBag, Sofa, Tag, Washer,
} from 'reicon-react';

/* The live catalogue names its own departments, so the icon is chosen from words in
   the slug, most specific first, with a tag for anything unmatched. */
const RULES: ReadonlyArray<readonly [RegExp, typeof Tag]> = [
  [/phone|tablet|mobile/, Mobile],
  [/computer|laptop/, Laptop],
  [/electronic|gadget|audio|tv/, Headphones],
  [/appliance/, Washer],
  [/furniture/, Sofa],
  [/sport|fitness/, Dumbbell],
  [/book|media/, Book],
  [/kitchen|home/, Home],
  [/fashion|cloth|wear|shoe/, Hanger],
  [/beauty|health|personal|cosmetic/, Perfume],
  [/motorcycle|bike|vehicle|car|auto|motor/, Car],
  [/propert|estate|land|house/, House],
  [/food|agric|farm|grocer/, Leaf],
  [/service|repair|professional|business/, Briefcase],
  [/travel|flight|tour/, Plane],
  [/bag|accessor|jewel|watch/, ShoppingBag],
];

export function categoryIcon(id: string) {
  // Word starts only, so "personal-care" does not match "car".
  const words = id.split('-');
  return RULES.find(([re]) => words.some((w) => w.search(re) === 0))?.[1] ?? Tag;
}
