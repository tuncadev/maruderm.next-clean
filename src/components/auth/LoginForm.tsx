"use client";

import { useActionState } from "react";
import Link from "next/link";
import { loginAction, type AuthFormState } from "@/app/actions/auth";
import { useStorefrontI18n } from "@/i18n/StorefrontI18nProvider";
import { localizePathname } from "@/i18n/pathname";

const initialState: AuthFormState = {};

export default function LoginForm() {
  const [state, formAction, pending] = useActionState(loginAction, initialState);
  const { locale, dictionary } = useStorefrontI18n();

  return (
    <form className="auth-form" action={formAction}>
      <input type="hidden" name="locale" value={locale} />
      <label className="auth-field">
        <span>{dictionary.ui.emailOrLogin}</span>
        <input type="text" name="identifier" autoComplete="username" required />
      </label>
      <label className="auth-field">
        <span>{dictionary.ui.password}</span>
        <input type="password" name="password" autoComplete="current-password" required />
      </label>
      {state.error && <p className="auth-form__error">{state.error}</p>}
      <button type="submit" className="button button--dark" disabled={pending}>
        {pending ? dictionary.ui.signingIn : dictionary.ui.signIn}
      </button>
      <p className="auth-form__switch">
        {dictionary.ui.noAccount} <Link href={localizePathname("/register", locale)}>{dictionary.ui.register}</Link>
      </p>
    </form>
  );
}
