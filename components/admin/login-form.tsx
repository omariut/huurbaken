"use client";

import { useActionState } from "react";
import { useLocale, useTranslations } from "next-intl";
import { signIn, type SignInState } from "@/lib/actions/auth";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export function LoginForm() {
  const t = useTranslations("Admin.login");
  const locale = useLocale();
  // useActionState: the server action's return value becomes `state`,
  // and `pending` is true while it runs. Works without JS too (plain POST).
  const [state, formAction, pending] = useActionState<SignInState, FormData>(signIn, null);

  return (
    <form action={formAction} className="space-y-5">
      <input type="hidden" name="locale" value={locale} />
      {state?.error && (
        <p role="alert" className="rounded-lg border border-error/40 bg-error/5 p-3 text-sm font-medium text-error">
          {t(state.error)}
        </p>
      )}
      <div className="space-y-1.5">
        <Label htmlFor="admin-email">{t("email")}</Label>
        <Input
          id="admin-email"
          name="email"
          type="email"
          autoComplete="username"
          required
          defaultValue={state?.email}
          // Remount with the echoed value after a failed attempt.
          key={state?.email}
          className="h-11 text-base"
        />
      </div>
      <div className="space-y-1.5">
        <Label htmlFor="admin-password">{t("password")}</Label>
        <Input
          id="admin-password"
          name="password"
          type="password"
          autoComplete="current-password"
          required
          className="h-11 text-base"
        />
      </div>
      <Button type="submit" size="lg" className="h-11 w-full text-base" disabled={pending}>
        {pending ? t("submitting") : t("submit")}
      </Button>
    </form>
  );
}
