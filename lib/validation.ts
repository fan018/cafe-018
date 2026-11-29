import { z } from 'zod';

const line = z.string().trim().min(1, 'Fill in this field.').max(160);
const description = z.string().trim().min(1, 'Fill in this field.').max(3000);
const integer = z.string().regex(/^\d{1,6}$/, 'Enter a whole number from 0 to 999999.').transform(Number);
const optionalNumber = z.union([z.literal('').transform(() => null), integer]);
const date = z.string().date();
const url = z.string().max(2048).refine(value => value === '' || /^https:\/\//i.test(value) && z.string().url().safeParse(value).success, 'Enter a complete HTTPS URL.');
const phone = z.string().trim().refine(value => value === '' || /^\+[1-9][\d ()-]{6,24}$/.test(value) && value.replace(/\D/g, '').length <= 15, 'Use an international number such as +91 followed by the local number.');

export const forms = {
  menu: z.object({ name: line, description, price: integer, calories: optionalNumber, protein: optionalNumber, categoryId: z.string().cuid(), vegetarian: z.boolean(), bestseller: z.boolean(), available: z.boolean(), published: z.boolean() }),
  categories: z.object({ name: line, position: integer, enabled: z.boolean() }),
  offers: z.object({ title: line, description, startsAt: date, endsAt: date, enabled: z.boolean() }).refine(value => value.startsAt <= value.endsAt, { path: ['endsAt'], message: 'Expiry must be on or after the start date.' }).transform(value => ({ ...value, startsAt: new Date(value.startsAt + 'T00:00:00+05:30'), endsAt: new Date(value.endsAt + 'T23:59:59.999+05:30') })),
  gallery: z.object({ caption: line, position: integer }),
  settings: z.object({ demoMode: z.boolean(), logo: line, heroHeading: line, heroDescription: description, about: description, phone, whatsapp: phone, address: z.string().trim().max(500), hours: z.string().trim().max(500), instagram: url, maps: url, footer: description }),
};
export const enquiryForm = z.object({ name: line, email: z.string().trim().email().max(254), message: description.min(10, 'Enter at least 10 characters.') });
export const loginForm = z.object({ email: z.string().trim().toLowerCase().email().max(254), password: z.string().min(1).max(128) });
