export type ProductStatus = 'available' | 'reserved';
export type DeliveryType = 'small_travel_item' | 'large_home_delivery' | 'europe_only' | 'general';

export type Product = {
  id: string;
  name: string;
  image_url: string;
  product_url: string;
  description: string;
  short_note: string;
  status: ProductStatus;
  reserved_by: string | null;
  reserved_at: string | null;
  delivery_type: DeliveryType;
  delivery_note: string;
  created_at: string;
  updated_at: string;
};

export const sampleProducts: Product[] = [
  {
    id: 'vertbaudet-footmuff',
    name: 'Chancelière imperméable',
    image_url: '/vertbaudet-footmuff.jpg',
    product_url: 'https://www.vertbaudet.at/fu-sack-fur-kinderwagen-babyschale-wetterfest-nachtblau.htm?ProductId=703210193&FiltreCouleur=6399',
    description: 'Garde bébé au chaud dehors.',
    short_note: 'Garde bébé au chaud dehors.',
    status: 'available',
    reserved_by: null,
    reserved_at: null,
    delivery_type: 'europe_only',
    delivery_note:
      'Cet article est plus facile à trouver ou à acheter en Europe.',
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  },
  {
    id: 'momcozy-baby-carrier',
    name: 'Porte-bébé ergonomique',
    image_url: '/momcozy-baby-carrier.jpg',
    product_url: 'https://de.momcozy.com/products/ergonomic-cozy-and-lightweight-baby-carrier?variant=49682118639856',
    description: 'Garde bébé près de vous.',
    short_note: 'Garde bébé près de vous.',
    status: 'available',
    reserved_by: null,
    reserved_at: null,
    delivery_type: 'europe_only',
    delivery_note:
      'Cet article est plus facile à trouver ou à acheter en Europe.',
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  },
  {
    id: 'momcozy-nail-file',
    name: 'Lime à ongles électrique',
    image_url: '/momcozy-nail-file.jpg',
    product_url: 'https://de.momcozy.com/products/momcozy-electric-baby-nail-file',
    description: 'Lime les ongles de bébé.',
    short_note: 'Lime les ongles de bébé.',
    status: 'available',
    reserved_by: null,
    reserved_at: null,
    delivery_type: 'europe_only',
    delivery_note:
      'Petit article facile à transporter dans nos bagages.',
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  },
  {
    id: 'chicco-meal-set',
    name: 'Set repas en silicone, 3 pièces',
    image_url: '/chicco-meal-set.jpg',
    product_url: 'https://www.babymarkt.com/at/p/chicco-3-tlg-mahlzeiten-set-silikon-rosa-8450544/',
    description: 'Facilite les repas de bébé.',
    short_note: 'Facilite les repas de bébé.',
    status: 'available',
    reserved_by: null,
    reserved_at: null,
    delivery_type: 'europe_only',
    delivery_note:
      'Petit article facile à transporter dans nos bagages.',
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  },
  {
    id: 'chicco-mobile',
    name: 'Mobile musical avec veilleuse',
    image_url: '/chicco-mobile.jpg',
    product_url:
      'https://www.chicco.de/produkte/schwangerschaft-und-geburt/geburt/mobiles/next2dreams-mobile-nachtlicht-musik-baby-8058664089789-00007627100000.html',
    description: 'Apaise bébé avec musique douce.',
    short_note: 'Apaise bébé avec musique douce.',
    status: 'available',
    reserved_by: null,
    reserved_at: null,
    delivery_type: 'europe_only',
    delivery_note:
      'Cet article est plus facile à trouver ou à acheter en Europe.',
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  },
];
