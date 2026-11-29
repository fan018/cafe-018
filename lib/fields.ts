export type Section = 'menu' | 'categories' | 'offers' | 'gallery' | 'settings' | 'enquiries';
export type Field = { key: string; label: string; type?: 'textarea' | 'number' | 'checkbox' | 'date' | 'image' | 'select' | 'url' | 'tel'; required?: boolean; default?: string | boolean | number };
export const sections = {
  menu: 'Menu items', categories: 'Categories', offers: 'Offers', gallery: 'Gallery',
  settings: 'Website content', enquiries: 'Enquiries',
} satisfies Record<Section, string>;

export const fields: Record<Exclude<Section, 'enquiries'>, Field[]> = {
  menu: [
    { key: 'name', label: 'Product name', required: true }, { key: 'categoryId', label: 'Category', type: 'select', required: true },
    { key: 'description', label: 'Description', type: 'textarea', required: true }, { key: 'image', label: 'Product image', type: 'image' },
    { key: 'price', label: 'Price in INR', type: 'number', required: true }, { key: 'calories', label: 'Calories (kcal)', type: 'number' },
    { key: 'protein', label: 'Protein (g)', type: 'number' }, { key: 'vegetarian', label: 'Vegetarian', type: 'checkbox', default: true },
    { key: 'bestseller', label: 'Bestseller', type: 'checkbox' }, { key: 'available', label: 'Available', type: 'checkbox', default: true },
    { key: 'published', label: 'Published', type: 'checkbox' },
  ],
  categories: [
    { key: 'name', label: 'Category name', required: true }, { key: 'position', label: 'Display order', type: 'number', default: 0, required: true },
    { key: 'image', label: 'Category image', type: 'image' }, { key: 'enabled', label: 'Enabled', type: 'checkbox', default: true },
  ],
  offers: [
    { key: 'title', label: 'Offer title', required: true }, { key: 'description', label: 'Description', type: 'textarea', required: true },
    { key: 'image', label: 'Offer banner', type: 'image' }, { key: 'startsAt', label: 'Start date (India time)', type: 'date', required: true },
    { key: 'endsAt', label: 'Expiry date, inclusive (India time)', type: 'date', required: true }, { key: 'enabled', label: 'Enabled', type: 'checkbox', default: true },
  ],
  gallery: [
    { key: 'image', label: 'Gallery image', type: 'image' }, { key: 'caption', label: 'Caption', required: true },
    { key: 'position', label: 'Display order', type: 'number', default: 0, required: true },
  ],
  settings: [
    { key: 'demoMode', label: 'Show demo content notice', type: 'checkbox', default: true },
    { key: 'logo', label: 'Wordmark and logo alt text', required: true }, { key: 'logoImage', label: 'Logo image', type: 'image' },
    { key: 'heroHeading', label: 'Hero heading', required: true }, { key: 'heroDescription', label: 'Hero description', type: 'textarea', required: true },
    { key: 'heroImage', label: 'Hero image', type: 'image' }, { key: 'about', label: 'About content', type: 'textarea', required: true },
    { key: 'aboutImage', label: 'About image', type: 'image' }, { key: 'phone', label: 'Phone number with country code', type: 'tel' },
    { key: 'whatsapp', label: 'WhatsApp number with country code', type: 'tel' }, { key: 'address', label: 'Address', type: 'textarea' },
    { key: 'hours', label: 'Opening hours', type: 'textarea' }, { key: 'instagram', label: 'Instagram URL', type: 'url' },
    { key: 'maps', label: 'Google Maps URL', type: 'url' }, { key: 'footer', label: 'Footer content', type: 'textarea', required: true },
  ],
};
