import type { Field } from '@/lib/fields';
import { Photo } from './photo';

export function RecordFields({ fields, values, options }: {
  fields: Field[]; values?: Record<string, unknown>; options: { id: string; name: string }[];
}) {
  return <div className="record-fields">{fields.map(field => {
    const raw = values?.[field.key] ?? field.default ?? '';
    const value = raw instanceof Date ? new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Kolkata', dateStyle: 'short' }).format(raw) : String(raw);
    if (field.type === 'checkbox') return <label key={field.key} className="check-field"><input type="checkbox" name={field.key} defaultChecked={raw === true} />{field.label}</label>;
    return <label key={field.key} className={field.type === 'textarea' ? 'field-wide' : undefined}>{field.label}
      {field.type === 'textarea' ? <textarea name={field.key} defaultValue={value} required={field.required} maxLength={3000} rows={3} /> :
        field.type === 'select' ? <select name={field.key} defaultValue={value} required={field.required}><option value="">Select a category</option>{options.map(option => <option key={option.id} value={option.id}>{option.name}</option>)}</select> :
        field.type === 'image' ? <>{value && <Photo src={value} alt={'Current ' + field.label.toLowerCase()} className="admin-image" sizes="135px" />}<input type="file" name={field.key} accept="image/jpeg,image/png,image/webp" required={field.required} /><span className="field-hint">JPEG, PNG or WebP · Up to 5 MB</span></> :
        <input type={field.type ?? 'text'} name={field.key} defaultValue={value} required={field.required} min={field.type === 'number' ? 0 : undefined} max={field.type === 'number' ? 999999 : undefined} />}
    </label>;
  })}</div>;
}
