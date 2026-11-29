'use client';
import { startTransition, useActionState } from 'react';
import type { ActionState } from '@/lib/actions';

export function ActionForm({ action, children, submit, pendingLabel = 'Saving…', className = '', confirm, preserve = false }: {
  action: (state: ActionState, data: FormData) => Promise<ActionState>;
  children?: React.ReactNode; submit: string; pendingLabel?: string; className?: string; confirm?: string; preserve?: boolean;
}) {
  const [state, dispatch, pending] = useActionState(action, {});
  return <form className={'action-form ' + className} action={dispatch} onSubmit={event => {
    if (confirm && !window.confirm(confirm)) { event.preventDefault(); return; }
    if (preserve) {
      event.preventDefault();
      const data = new FormData(event.currentTarget);
      // Dispatching inside a transition keeps the uncontrolled inputs intact.
      startTransition(() => dispatch(data));
    }
  }}>
    <fieldset disabled={pending}>{children}<button className={'button ' + (confirm ? 'danger' : 'accent')} type="submit" disabled={pending}>{pending ? pendingLabel : submit}</button></fieldset>
    {state.error && <p className="form-error" role="alert">{state.error}</p>}
    {state.success && <p className="form-success" role="status">{state.success}</p>}
  </form>;
}
