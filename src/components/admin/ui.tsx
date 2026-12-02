"use client";

import { startTransition, useActionState, useState, type FormEvent } from "react";
import { useTranslations } from "next-intl";
import type { AdminFormState } from "@/app/actions/admin/shared";

/** Shows the result of an admin form action. */
export function FormMessage({ state, savedHint }: { state: AdminFormState; savedHint?: boolean }) {
  const t = useTranslations("admin");
  if (!state && !savedHint) return null;
  if (!state || state.ok) {
    return <p role="status" className="font-semibold text-leaf">{t("common.saved")}</p>;
  }
  const key = state.error ?? "invalid";
  return (
    <p role="alert" className="font-semibold text-red-700">
      {t.has(`errors.${key}`) ? t(`errors.${key}`) : t("errors.invalid")}
    </p>
  );
}

/** Two-step delete: first click arms, second click submits. Avoids blocking browser dialogs. */
export function ConfirmDelete({ action, id, locale }: { action: (fd: FormData) => Promise<void>; id: string; locale?: string }) {
  const t = useTranslations("admin.common");
  const [armed, setArmed] = useState(false);
  return (
    <form action={action} className="inline-flex items-center gap-2">
      <input type="hidden" name="id" value={id} />
      {locale && <input type="hidden" name="locale" value={locale} />}
      {armed ? (
        <>
          <button className="rounded-full bg-red-700 px-4 py-2 text-sm font-semibold text-white">{t("confirmDelete")}</button>
          <button type="button" onClick={() => setArmed(false)} className="text-sm underline">{t("cancel")}</button>
        </>
      ) : (
        <button type="button" onClick={() => setArmed(true)} className="text-sm font-semibold text-red-700 hover:underline">
          {t("delete")}
        </button>
      )}
    </form>
  );
}

/**
 * useActionState without React 19's automatic form reset, so a validation error
 * doesn't wipe what the admin typed. Use as <form onSubmit={onSubmit}>.
 */
export function useAdminForm(fn: (prev: AdminFormState, fd: FormData) => Promise<AdminFormState>) {
  const [state, action, pending] = useActionState(fn, null);
  const onSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    startTransition(() => action(fd));
  };
  return [state, onSubmit, pending] as const;
}
