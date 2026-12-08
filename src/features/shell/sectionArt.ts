/* Pictures for the catalogue's categories (public/categories), by slug. An admin's own
   upload wins; a category with neither shows its department's icon. */
const ART = new Set(
  `cars-suvs luxury-cars electric vans motorcycles trucks vehicle-parts phones laptops audio cameras wearables gaming tvs
  womens mens shoes bags eyewear accessories furniture kitchen decor lighting bedding garden fitness cycling football outdoor
  sportswear fridges washing ac generators microwaves rent sale shortlets land office watches rings necklaces earrings toys
  prams kids-clothing nursery textbooks fiction vinyl comics guitars keyboards drums dj repairs cleaning moving tutoring events
  wigs-hair-extensions skincare makeup fragrances hair-care grooming-tools foodstuff-grains
  drinks-beverages snacks-confectionery livestock-poultry farm-inputs-machinery supplements-vitamins herbal-traditional
  medical-equipment safety-security beauty-services dogs-puppies cats-other-pets pet-food-accessories`.split(/\s+/),
);

/** Slugs that share a picture with another. Departments are shown by one of their sections'. */
const SAME: Record<string, string> = {
  // the live catalogue's sections
  'mobile-phones': 'phones', smartwatches: 'wearables', 'laptops-computers': 'laptops', 'tvs-projectors': 'tvs',
  'audio-speakers': 'audio', 'cameras-photography': 'cameras', 'generators-power': 'generators', 'womens-clothing': 'womens',
  'mens-clothing': 'mens', 'mens-shoes': 'shoes', 'bags-luggage': 'bags', 'watches-jewellery': 'watches',
  'kitchen-appliances': 'microwaves', 'home-appliances': 'washing', 'home-decor': 'decor', 'kitchenware-dining': 'kitchen',
  'bedding-linen': 'bedding', 'garden-outdoor': 'garden', cars: 'cars-suvs', 'motorcycles-tricycles': 'motorcycles',
  'buses-heavy-vehicles': 'trucks', 'houses-for-rent': 'rent', 'houses-for-sale': 'sale', 'land-plots': 'land',
  'commercial-property': 'office', 'short-let': 'shortlets', 'baby-gear': 'prams', 'toys-games': 'toys',
  'gym-fitness-equipment': 'fitness', 'sportswear-gear': 'sportswear', 'repairs-technicians': 'repairs',
  'events-services': 'events', 'logistics-services': 'moving', 'cleaning-services': 'cleaning',
  'tutoring-services': 'tutoring', books: 'textbooks', 'musical-instruments': 'guitars', 'digital-products': 'laptops',
  // no picture of their own: the nearest we have
  tablets: 'phones', 'phone-accessories': 'audio', 'phone-parts': 'repairs', 'computer-accessories': 'laptops',
  'traditional-ankara': 'womens', 'womens-shoes': 'shoes', 'underwear-sleepwear': 'womens', 'tyres-rims': 'vehicle-parts',
  'kids-shoes': 'shoes', 'baby-feeding-care': 'nursery', 'stationery-school': 'textbooks', 'art-collectibles': 'decor',
  'tailoring-services': 'womens', 'building-services': 'repairs', 'digital-services': 'laptops',
  'professional-services': 'office', 'office-equipment': 'office', 'catering-equipment': 'kitchen',
  'building-materials': 'repairs', 'industrial-machinery': 'generators',
  // departments, in the live catalogue and the mock
  'beauty-personal-care': 'makeup', 'food-agriculture': 'foodstuff-grains', 'pets-animals': 'dogs-puppies',
  'phones-tablets': 'phones', electronics: 'tvs', fashion: 'womens', home: 'furniture',
  'home-garden': 'furniture', vehicles: 'cars-suvs', property: 'sale', 'baby-kids': 'prams', baby: 'prams',
  'health-fitness': 'fitness', healthy: 'fitness',
  'business-industrial': 'generators', services: 'repairs', 'books-media-hobbies': 'textbooks',
  sports: 'fitness', 'sports-outdoors': 'football', appliances: 'fridges',
  jewellery: 'watches', instruments: 'guitars',
};

export function sectionImage(slug: string, uploaded?: string) {
  // the live API still holds relative seed paths with no file behind them
  if (uploaded && !uploaded.startsWith('/')) return uploaded;
  const name = SAME[slug] ?? slug;
  return ART.has(name) ? `/categories/${name}.webp` : undefined;
}
