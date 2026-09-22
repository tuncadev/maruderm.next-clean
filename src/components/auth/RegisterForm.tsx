"use client";

import { useActionState } from "react";
import Link from "next/link";
import { registerAction, type AuthFormState } from "@/app/actions/auth";
import { useStorefrontI18n } from "@/i18n/StorefrontI18nProvider";
import { localizePathname } from "@/i18n/pathname";

const initialState: AuthFormState = {};

export default function RegisterForm() {
  const [state, formAction, pending] = useActionState(registerAction, initialState);
  const { locale, dictionary } = useStorefrontI18n();

  return (
    <form className="auth-form" action={formAction}>
      <input type="hidden" name="locale" value={locale} />
      <div className="auth-form__row">
        <label className="auth-field">
          <span>{dictionary.ui.firstName}</span>
          <input type="text" name="firstName" autoComplete="given-name" />
        </label>
        <label className="auth-field">
          <span>{dictionary.ui.lastName}</span>
          <input type="text" name="lastName" autoComplete="family-name" />
        </label>
      </div>
      <label className="auth-field">
        <span>Email</span>
        <input type="email" name="email" autoComplete="email" required />
      </label>
      <label className="auth-field">
        <span>{dictionary.ui.password}</span>
        <input type="password" name="password" autoComplete="new-password" minLength={8} required />
      </label>
      {state.error && <p className="auth-form__error">{state.error}</p>}
      <button type="submit" className="button button--dark" disabled={pending}>
        {pending ? dictionary.ui.creatingAccount : dictionary.ui.register}
      </button>
      <p className="auth-form__switch">
        {dictionary.ui.alreadyAccount} <Link href={localizePathname("/login", locale)}>{dictionary.ui.signIn}</Link>
      </p>
    </form>
  );
}
