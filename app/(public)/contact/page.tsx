import { ContactDetails } from '@/components/public-content';
import { ActionForm } from '@/components/action-form';
import { sendEnquiry } from '@/lib/actions';
import { settings } from '@/lib/db';
import { pageMeta } from '@/lib/meta';
export const metadata = pageMeta('Contact', 'Check opening hours, plan a visit or contact 018 Café.', '/contact');

export default async function Contact() {
  const site = await settings();
  return <section className="shell section page-section"><div className="page-intro"><h1>Contact us.</h1><p>Plan a visit or send us a message.</p></div><div className="split contact-split">
    <ContactDetails site={site} />
    <div className="enquiry-box"><h2>Send an enquiry</h2><ActionForm action={sendEnquiry} submit="Send enquiry" pendingLabel="Sending…">
      <label>Your name<input name="name" autoComplete="name" required maxLength={160} /></label>
      <label>Email address<input name="email" type="email" autoComplete="email" required maxLength={254} /></label>
      <label>Message<textarea name="message" required minLength={10} maxLength={3000} rows={5} /></label>
      <label hidden>Website<input name="website" tabIndex={-1} autoComplete="off" /></label>
    </ActionForm></div>
  </div></section>;
}
