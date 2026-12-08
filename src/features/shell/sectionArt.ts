/* Pictures for the sections the catalogue had when they were made (public/categories).
   An admin's own upload wins; a section with neither shows its department's icon. */
const ART = new Set(
  `cars-suvs luxury-cars electric vans motorcycles trucks vehicle-parts phones laptops audio cameras wearables gaming tvs
  womens mens shoes bags eyewear accessories furniture kitchen decor lighting bedding garden fitness cycling football outdoor
  sportswear fridges washing ac generators microwaves rent sale shortlets land office watches rings necklaces earrings toys
  prams kids-clothing nursery textbooks fiction vinyl comics guitars keyboards drums dj repairs cleaning moving tutoring events`.split(/\s+/),
);

export const sectionImage = (slug: string, uploaded?: string) => uploaded ?? (ART.has(slug) ? `/categories/${slug}.webp` : undefined);

/** A department is shown by one of its sections' pictures. */
const DEPARTMENT: Record<string, string> = {
  vehicles: 'cars-suvs', electronics: 'phones', fashion: 'womens', home: 'furniture', sports: 'fitness', appliances: 'fridges',
  property: 'sale', jewellery: 'watches', baby: 'prams', books: 'textbooks', instruments: 'guitars', services: 'repairs',
};

export const departmentImage = (slug: string, uploaded?: string) => sectionImage(DEPARTMENT[slug] ?? '', uploaded);
