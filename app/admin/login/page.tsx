import Link from 'next/link';
import { redirect } from 'next/navigation';
import { ActionForm } from '@/components/action-form';
import { login } from '@/lib/actions';
import { currentAdmin } from '@/lib/security';

export default async function Login() {
  if (await currentAdmin()) redirect('/admin');
  return <main id="main" className="login-screen"><div className="login-card">
    <Link href="/" className="wordmark" aria-label="018 Café home">018.</Link>
    <h1>Admin sign in</h1><p>Manage your café menu, website and enquiries.</p>
    <ActionForm action={login} submit="Sign in" pendingLabel="Signing in…">
      <label>Email<input type="email" name="email" required autoComplete="username" maxLength={254} /></label>
      <label>Password<input type="password" name="password" required autoComplete="current-password" maxLength={128} /></label>
    </ActionForm>
  </div></main>;
}
