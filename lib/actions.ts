'use server';

import { Prisma } from '@prisma/client';
import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { headers } from 'next/headers';
import { db } from './db';
import { allowAttempt, checkOrigin, closeSession, openSession, requireAdmin, verifyPassword } from './security';
import { removeImage, saveImage, ImageError } from './images';
import { fields, type Section } from './fields';
import { enquiryForm, forms, loginForm } from './validation';

export type ActionState = { error?: string; success?: string };
const firstIssue = (issue: {path: (string | number)[]; message: string}) => (issue.path[0] ? String(issue.path[0]).replace(/([A-Z])/g, ' $1').replace(/^./, char => char.toUpperCase()) + ' — ' : '') + issue.message;
async function clientKey() {
  return (await headers()).get('x-forwarded-for')?.split(',').at(-1)?.trim() ?? 'local';
}

export async function login(_: ActionState, form: FormData): Promise<ActionState> {
  await checkOrigin();
  const parsed = loginForm.safeParse(Object.fromEntries(form));
  if (!parsed.success) return { error: 'Enter a valid email address and password.' };
  const { email, password } = parsed.data;
  if (!await allowAttempt('login-client:' + await clientKey(), 30, 900_000) || !await allowAttempt('login-account:' + email, 8, 900_000)) return { error: 'Too many attempts. Try again in 15 minutes.' };
  const admin = await db.adminUser.findUnique({ where: { email } });
  if (!await verifyPassword(password, admin?.passwordHash) || !admin) return { error: 'Email or password is incorrect.' };
  await openSession(admin.id);
  redirect('/admin');
}

export async function logout() {
  await checkOrigin();
  await closeSession();
  redirect('/admin/login');
}

export async function sendEnquiry(_: ActionState, form: FormData): Promise<ActionState> {
  await checkOrigin();
  const parsed = enquiryForm.safeParse(Object.fromEntries(form));
  if (!parsed.success) return { error: firstIssue(parsed.error.issues[0]) };
  if (form.get('website')) return { success: 'Your enquiry has been sent.' };
  try {
    if (!await allowAttempt('enquiry:' + await clientKey(), 8, 600_000)) return { error: 'Too many enquiries. Please try again later.' };
    await db.enquiry.create({ data: parsed.data });
  } catch (error) {
    console.error('Enquiry submission failed', error);
    return { error: 'Your enquiry could not be saved. Please try again.' };
  }
  return { success: 'Your enquiry has been sent.' };
}

function mutationError(error: unknown): ActionState {
  if (error instanceof ImageError) return { error: error.message };
  if (error instanceof Prisma.PrismaClientKnownRequestError) {
    if (error.code === 'P2002') return { error: 'A record with that name already exists.' };
    if (error.code === 'P2003') return { error: 'This category is in use or no longer exists. Check its menu items first.' };
    if (error.code === 'P2025') return { error: 'This record no longer exists. Refresh and try again.' };
  }
  console.error('Admin mutation failed', error);
  return { error: 'The change could not be saved. Please try again.' };
}

type Editable = Exclude<Section, 'enquiries'>;

export async function saveRecord(section: Editable, id: string | null, _: ActionState, form: FormData): Promise<ActionState> {
  await checkOrigin();
  await requireAdmin();
  if (!Object.hasOwn(forms, section)) return { error: 'Invalid section.' };
  const parsed = forms[section].safeParse(Object.fromEntries(fields[section].filter(f => f.type !== 'image').map(f =>
    [f.key, f.type === 'checkbox' ? form.get(f.key) === 'on' : form.get(f.key) ?? ''],
  )));
  if (!parsed.success) return { error: firstIssue(parsed.error.issues[0]) };

  const uploaded: Record<string, string> = {};
  const oldImages: string[] = [];
  try {
    for (const field of fields[section].filter(f => f.type === 'image')) {
      const image = await saveImage(form, field.key);
      if (image) uploaded[field.key] = image;
    }
    if (section === 'gallery' && !id && !uploaded.image) throw new ImageError('Select a gallery image.');
    await db.$transaction(async tx => {
      const existing = id ? await ({
        menu: () => tx.menuItem.findUniqueOrThrow({ where: { id } }),
        categories: () => tx.category.findUniqueOrThrow({ where: { id } }),
        offers: () => tx.offer.findUniqueOrThrow({ where: { id } }),
        gallery: () => tx.galleryImage.findUniqueOrThrow({ where: { id } }),
        settings: () => tx.siteSettings.findUniqueOrThrow({ where: { id: 'site' } }),
      }[section])() : null;
      for (const key of Object.keys(uploaded)) {
        const old = (existing as Record<string, unknown> | null)?.[key];
        if (typeof old === 'string') oldImages.push(old);
      }
      const where = { id: id ?? '' };
      switch (section) {
        case 'menu': {
          const data = { ...(parsed.data as ReturnType<typeof forms.menu.parse>), ...uploaded };
          if (id) await tx.menuItem.update({ where, data });
          else await tx.menuItem.create({ data: { image: '/photos/coffee.jpg', ...data } });
          break;
        }
        case 'categories': {
          const data = { ...(parsed.data as ReturnType<typeof forms.categories.parse>), ...uploaded };
          if (id) await tx.category.update({ where, data });
          else await tx.category.create({ data });
          break;
        }
        case 'offers': {
          const data = { ...(parsed.data as ReturnType<typeof forms.offers.parse>), ...uploaded };
          if (id) await tx.offer.update({ where, data });
          else await tx.offer.create({ data: { image: '/photos/breakfast.jpg', ...data } });
          break;
        }
        case 'gallery': {
          const data = { ...(parsed.data as ReturnType<typeof forms.gallery.parse>), ...uploaded };
          if (id) await tx.galleryImage.update({ where, data });
          else await tx.galleryImage.create({ data: { ...data, image: uploaded.image } });
          break;
        }
        case 'settings': {
          const data = { ...(parsed.data as ReturnType<typeof forms.settings.parse>), ...uploaded };
          await tx.siteSettings.upsert({ where: { id: 'site' }, create: data, update: data });
        }
      }
    });
  } catch (error) {
    await Promise.all(Object.values(uploaded).map(removeImage));
    return mutationError(error);
  }
  await Promise.all(oldImages.map(removeImage));
  revalidatePath('/', 'layout');
  if (!id && section !== 'settings') redirect('/admin/' + section + '?notice=created');
  return { success: 'Changes saved.' };
}

export async function deleteRecord(section: Exclude<Section, 'settings'>, id: string): Promise<ActionState> {
  await checkOrigin();
  await requireAdmin();
  const where = { id };
  try {
    const deleted = await ({
      menu: () => db.menuItem.delete({ where }),
      categories: () => db.category.delete({ where }),
      offers: () => db.offer.delete({ where }),
      gallery: () => db.galleryImage.delete({ where }),
      enquiries: () => db.enquiry.delete({ where }),
    }[section])();
    if ('image' in deleted) await removeImage(deleted.image);
  } catch (error) {
    return mutationError(error);
  }
  revalidatePath('/', 'layout');
  redirect('/admin/' + section + '?notice=deleted');
}

export async function markRead(id: string): Promise<ActionState> {
  await checkOrigin();
  await requireAdmin();
  try {
    await db.enquiry.update({ where: { id }, data: { read: true } });
  } catch (error) {
    return mutationError(error);
  }
  revalidatePath('/admin');
  revalidatePath('/admin/enquiries');
  redirect('/admin/enquiries?edit=' + encodeURIComponent(id) + '&notice=read');
}
