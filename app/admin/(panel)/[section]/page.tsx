import Link from 'next/link';
import { notFound } from 'next/navigation';
import { db, activeOffers } from '@/lib/db';
import { requireAdmin } from '@/lib/security';
import { deleteRecord, markRead, saveRecord } from '@/lib/actions';
import { fields, sections, type Section } from '@/lib/fields';
import { ActionForm } from '@/components/action-form';
import { RecordFields } from '@/components/record-fields';
import { Photo } from '@/components/photo';

type Row = { id: string; label: string; detail: string; status: string; image?: string; read?: boolean };
const statusOptions: Partial<Record<Section, Record<string, string>>> = {
  menu: { available: 'Available', unavailable: 'Unavailable', published: 'Published', drafts: 'Drafts' },
  categories: { enabled: 'Enabled', disabled: 'Disabled' },
  offers: { active: 'Active', inactive: 'Inactive' },
  enquiries: { unread: 'Unread', read: 'Read' },
};

export default async function AdminSection({ params, searchParams }: {
  params: Promise<{ section: string }>; searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  await requireAdmin();
  const [{ section: segment }, query] = await Promise.all([params, searchParams]);
  if (!Object.hasOwn(sections, segment)) notFound();
  const section = segment as Section;
  const path = '/admin/' + section;
  const edit = typeof query.edit === 'string' ? query.edit : undefined;
  const search = typeof query.q === 'string' ? query.q.slice(0, 160) : '';
  const status = typeof query.status === 'string' && Object.hasOwn(statusOptions[section] ?? {}, query.status) ? query.status : '';
  const now = new Date();

  if (section === 'settings' || (edit && section !== 'enquiries')) {
    const isNew = edit === 'new' && section !== 'settings';
    const id = section === 'settings' ? 'site' : isNew ? null : edit ?? null;
    const where = { id: id ?? '' };
    const [record, options] = await Promise.all([
      id ? ({
        menu: () => db.menuItem.findUnique({ where }), categories: () => db.category.findUnique({ where }),
        offers: () => db.offer.findUnique({ where }), gallery: () => db.galleryImage.findUnique({ where }),
        settings: () => db.siteSettings.findUnique({ where }),
      }[section])() : null,
      section === 'menu' ? db.category.findMany({ select: { id: true, name: true }, orderBy: { name: 'asc' } }) : [],
    ]);
    if (id && !record && section !== 'settings') notFound();
    const editorFields = fields[section].map(field => section === 'gallery' && isNew && field.key === 'image' ? { ...field, required: true } : field);
    return <><div className="admin-heading"><h1>{section === 'settings' ? sections.settings : (isNew ? 'Add · ' : 'Edit · ') + sections[section]}</h1>{section !== 'settings' && <Link href={path}>Back to list</Link>}</div>
      <div className="admin-card"><ActionForm action={saveRecord.bind(null, section, id)} submit={isNew ? 'Create record' : 'Save changes'} preserve>
        <RecordFields key={id ?? 'new'} fields={editorFields} values={record ?? undefined} options={options} />
      </ActionForm></div>
      {id && section !== 'settings' && <div className="admin-delete"><ActionForm action={deleteRecord.bind(null, section, id)} submit="Delete record" pendingLabel="Deleting…" confirm="Permanently delete this record?" /></div>}
    </>;
  }

  const contains = { contains: search.trim() };
  const isActive = activeOffers(now);
  const rows: Row[] = await ({
    menu: async () => (await db.menuItem.findMany({
      where: { OR: [{ name: contains }, { description: contains }, { category: { name: contains } }], available: status === 'available' ? true : status === 'unavailable' ? false : undefined, published: status === 'published' ? true : status === 'drafts' ? false : undefined },
      include: { category: true }, orderBy: { name: 'asc' },
    })).map(row => ({ ...row, label: row.name, detail: row.category.name + ' · ₹' + row.price, status: (row.published ? 'Published' : 'Draft') + ' · ' + (row.available ? 'Available' : 'Unavailable') })),
    categories: async () => (await db.category.findMany({ where: { name: contains, enabled: status ? status === 'enabled' : undefined }, include: { _count: { select: { items: true } } }, orderBy: [{ position: 'asc' }, { name: 'asc' }] }))
      .map(row => ({ ...row, label: row.name, detail: row._count.items + ' items · Order ' + row.position, status: row.enabled ? 'Enabled' : 'Disabled' })),
    offers: async () => (await db.offer.findMany({ where: { OR: [{ title: contains }, { description: contains }], ...(status === 'active' ? isActive : status === 'inactive' ? { NOT: isActive } : {}) }, orderBy: { startsAt: 'desc' } }))
      .map(row => ({ ...row, label: row.title, detail: new Intl.DateTimeFormat('en-IN', { timeZone: 'Asia/Kolkata', dateStyle: 'medium' }).formatRange(row.startsAt, row.endsAt), status: !row.enabled ? 'Disabled' : row.startsAt > now ? 'Scheduled' : row.endsAt < now ? 'Expired' : 'Active' })),
    gallery: async () => (await db.galleryImage.findMany({ where: { caption: contains }, orderBy: [{ position: 'asc' }, { createdAt: 'asc' }] }))
      .map(row => ({ ...row, label: row.caption, detail: 'Order ' + row.position, status: 'Visible' })),
    enquiries: async () => (await db.enquiry.findMany({ where: { OR: [{ name: contains }, { email: contains }, { message: contains }], read: status ? status === 'read' : undefined }, orderBy: { createdAt: 'desc' } }))
      .map(row => ({ ...row, label: row.name, detail: row.email, status: row.read ? 'Read' : 'Unread' })),
  }[section])();

  const enquiry = section === 'enquiries' && edit ? await db.enquiry.findUnique({ where: { id: edit } }) : null;
  return <><div className="admin-heading"><h1>{sections[section]}</h1>{section !== 'enquiries' && <Link href={path + '?edit=new'} className="button accent">Add {({ menu: 'item', categories: 'category', offers: 'offer', gallery: 'image' })[section]}</Link>}</div>
    {(query.notice === 'created' || query.notice === 'deleted') && <p role="status" className="form-success">{query.notice === 'created' ? 'Record created.' : 'Record deleted.'}</p>}
    {enquiry && query.notice === 'read' && <p role="status" className="form-success">Marked as read.</p>}
    {enquiry && <div className="admin-card enquiry-detail"><h2>{enquiry.name}</h2><p><a href={'mailto:' + enquiry.email}>{enquiry.email}</a> · {enquiry.createdAt.toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' })}</p><p className="message-body">{enquiry.message}</p>
      <div className="admin-actions">{!enquiry.read && <ActionForm action={markRead.bind(null, enquiry.id)} submit="Mark as read" />}<ActionForm action={deleteRecord.bind(null, 'enquiries', enquiry.id)} submit="Delete enquiry" pendingLabel="Deleting…" confirm="Permanently delete this enquiry?" /></div>
    </div>}
    <div className="admin-card">
      <form method="get" action={path} className="table-filters"><label><span className="sr-only">Search {sections[section].toLowerCase()}</span><input name="q" type="search" defaultValue={search} placeholder="Search records" maxLength={160} /></label>
        {statusOptions[section] && <label><span className="sr-only">Filter by status</span><select name="status" defaultValue={status}><option value="">All statuses</option>{Object.entries(statusOptions[section]).map(([key, label]) => <option key={key} value={key}>{label}</option>)}</select></label>}
        <button type="submit" className="button">Filter</button>{(search || status) && <Link href={path}>Clear</Link>}
      </form>
      {rows.length ? <div className="table-scroll"><table><thead><tr><th scope="col">Name</th><th scope="col">Details</th><th scope="col">Status</th><th scope="col">Action</th></tr></thead>
        <tbody>{rows.map(row => <tr key={row.id}><th scope="row"><span className="table-name">{row.image && <Photo src={row.image} alt="" className="table-thumb" sizes="42px" />}{row.label}</span></th><td>{row.detail}</td><td>{row.status}</td><td><Link href={path + '?edit=' + encodeURIComponent(row.id)} aria-label={(section === 'enquiries' ? 'View ' : 'Edit ') + row.label}>{section === 'enquiries' ? 'View' : 'Edit'}</Link></td></tr>)}</tbody>
      </table></div> : <p className="empty">No records found.</p>}
    </div>
  </>;
}
