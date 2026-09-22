"use client";

import { useActionState, useRef, useState } from "react";
import { useAccountTab } from "@/components/account/AccountTabContext";
import { addAddressAction, updateProfileAction, uploadAvatarAction, removeAvatarAction } from "@/app/actions/dashboard";
import type { DeliveryAddress } from "@/lib/dashboard";
import { AccountUserIcon, EditIcon, LocationIcon, StoreIcon } from "@/components/account/icons";
import { useLocaleText, useStorefrontI18n } from "@/i18n/StorefrontI18nProvider";

function AvatarUploader({ initials, avatarUrl }: { initials: string; avatarUrl: string }) {
  const t = useLocaleText();
  const { locale } = useStorefrontI18n();
  const [url, setUrl] = useState(avatarUrl);
  const [status, setStatus] = useState<{ message: string; error?: boolean } | null>(null);
  const [pending, setPending] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  async function handleFileChange(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) return;

    setPending(true);
    setStatus(null);

    const formData = new FormData();
    formData.set("avatar", file);
    formData.set("locale", locale);
    const result = await uploadAvatarAction(formData);

    if (result.avatarUrl !== undefined) {
      setUrl(result.avatarUrl);
      setStatus({ message: t("Фото профілю оновлено.", "Фото профиля обновлено.") });
    } else {
      setStatus({ message: result.error ?? t("Не вдалося завантажити зображення.", "Не удалось загрузить изображение."), error: true });
    }

    setPending(false);
    if (inputRef.current) inputRef.current.value = "";
  }

  async function handleRemove() {
    setPending(true);
    await removeAvatarAction();
    setUrl("");
    setStatus({ message: t("Фото видалено. Показуємо ініціали.", "Фото удалено. Показываем инициалы.") });
    setPending(false);
  }

  return (
    <section className="account-form-card account-avatar-card">
      <span className={`account-avatar account-avatar--profile${url ? " has-image" : ""}`}>
        {url ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={url} alt="" />
        ) : (
          <span>{initials}</span>
        )}
      </span>
      <div className="account-avatar-card__copy">
        <small>{t("Фото профілю", "Фото профиля")}</small>
        <h3>{t("Твій аватар", "Ваш аватар")}</h3>
        <p>{t("Завантаж JPG, PNG або WebP до 5 МБ. Фото буде використане в усьому кабінеті.", "Загрузите JPG, PNG или WebP до 5 МБ. Фото будет использовано во всем кабинете.")}</p>
      </div>
      <div className="account-avatar-card__actions">
        <label className="button" htmlFor="account-avatar-input">
          {t("Завантажити фото", "Загрузить фото")}
        </label>
        <input
          id="account-avatar-input"
          ref={inputRef}
          type="file"
          accept="image/jpeg,image/png,image/webp"
          disabled={pending}
          onChange={handleFileChange}
        />
        <button type="button" hidden={!url} disabled={pending} onClick={handleRemove}>
          {t("Видалити", "Удалить")}
        </button>
      </div>
      <p className={`account-avatar-card__status${status?.error ? " is-error" : ""}`} aria-live="polite">
        {status?.message}
      </p>
    </section>
  );
}

function AddressBook({ addresses }: { addresses: DeliveryAddress[] }) {
  const t = useLocaleText();
  const { locale } = useStorefrontI18n();
  const deliveryTypes = [t("Нова пошта", "Новая почта"), t("Укрпошта", "Укрпочта"), t("Кур'єрська доставка", "Курьерская доставка")];
  const [adding, setAdding] = useState(false);
  const [state, formAction, pending] = useActionState(addAddressAction, {});
  const [wasPending, setWasPending] = useState(false);

  // A submit just resolved with no error -- close the editor. Checked during
  // render (not an effect) since it only needs to react to state/pending
  // changing, matching React's "adjust state while rendering" pattern.
  if (wasPending !== pending) {
    setWasPending(pending);
    if (wasPending && !pending && !state.error) setAdding(false);
  }

  return (
    <section className="account-form-card">
      <div className="account-form-card__heading">
        <span className="account-form-card__icon--mint">
          <LocationIcon />
        </span>
        <div>
          <small>{t("Доставка", "Доставка")}</small>
          <h3>{t("Збережені адреси", "Сохраненные адреса")}</h3>
        </div>
      </div>
      <div className="account-addresses">
        {addresses.map((address, index) => (
          <label key={address.id} className={`account-address${address.selected ? " is-selected" : ""}`}>
            <input type="radio" name="address" value={address.id} defaultChecked={address.selected} disabled />
            <span>
              <StoreIcon />
            </span>
            <div>
              <small>{index === 0 ? t("Основна адреса", "Основной адрес") : t("Збережена адреса", "Сохраненный адрес")}</small>
              <strong>
                {address.type} · {address.location}
              </strong>
              <p>{address.city}</p>
            </div>
            <i>✓</i>
          </label>
        ))}
        <button type="button" className="account-address-add" onClick={() => setAdding(true)} hidden={adding}>
          <span>+</span>
          <strong>{t("Додати нову адресу", "Добавить новый адрес")}</strong>
        </button>
      </div>
      <div className="account-address-editor" hidden={!adding}>
        <div className="account-address-editor__heading">
          <div>
            <small>{t("Нова адреса", "Новый адрес")}</small>
            <h4>{t("Додай місце доставки", "Добавьте место доставки")}</h4>
          </div>
          <button type="button" aria-label={t("Закрити форму адреси", "Закрыть форму адреса")} onClick={() => setAdding(false)}>
            ×
          </button>
        </div>
        <form action={formAction}>
          <input type="hidden" name="locale" value={locale} />
          <div className="account-fields account-address-fields">
            <label>
              <span>{t("Спосіб доставки", "Способ доставки")}</span>
              <select name="type" defaultValue={deliveryTypes[0]}>
                {deliveryTypes.map((type) => (
                  <option key={type} value={type}>
                    {type}
                  </option>
                ))}
              </select>
            </label>
            <label>
              <span>{t("Місто", "Город")}</span>
              <input name="city" type="text" placeholder={t("Наприклад, Київ", "Например, Киев")} />
            </label>
            <label className="account-address-fields__wide">
              <span>{t("Відділення або вулиця", "Отделение или улица")}</span>
              <input name="location" type="text" placeholder={t("Відділення №12 або адреса", "Отделение №12 или адрес")} />
            </label>
          </div>
          <div className="account-address-editor__actions">
            <button type="button" onClick={() => setAdding(false)}>
              {t("Скасувати", "Отменить")}
            </button>
            <button className="button button--dark" type="submit" disabled={pending}>
              {pending ? t("Зберігаємо...", "Сохраняем...") : t("Зберегти адресу", "Сохранить адрес")}
            </button>
          </div>
          <p>{state.error}</p>
        </form>
      </div>
    </section>
  );
}

export default function ProfilePanel({
  customerId,
  firstName,
  lastName,
  displayName,
  email,
  initials,
  avatarUrl,
  addresses,
}: {
  customerId: string;
  firstName: string;
  lastName: string;
  displayName: string;
  email: string;
  initials: string;
  avatarUrl: string;
  addresses: DeliveryAddress[];
}) {
  const { active } = useAccountTab();
  const t = useLocaleText();
  const { locale } = useStorefrontI18n();
  const [editing, setEditing] = useState(false);
  const [state, formAction, pending] = useActionState(updateProfileAction, {});
  const [wasPending, setWasPending] = useState(false);
  const isActive = active === "profile";

  // A submit just resolved with no error -- exit edit mode. Checked during
  // render, not an effect, matching React's "adjust state while rendering"
  // pattern (it only needs to react to `pending` flipping false).
  if (wasPending !== pending) {
    setWasPending(pending);
    if (wasPending && !pending && !state.error) setEditing(false);
  }

  return (
    <section
      className={`account-panel${isActive ? " is-active" : ""}`}
      role="tabpanel"
      data-account-panel="profile"
      hidden={!isActive}
    >
      <header className="account-panel__heading account-panel__heading--action">
        <div>
          <span className="kicker">{t("Твої дані", "Ваши данные")}</span>
          <h2>{t("Особиста інформація", "Личная информация")}</h2>
          <p>{t("Керуй контактами та адресами для швидшого оформлення.", "Управляйте контактами и адресами для более быстрого оформления.")}</p>
        </div>
        <button className="account-edit-button" type="button" onClick={() => setEditing((value) => !value)}>
          <EditIcon />
          <span>{editing ? t("Закрити", "Закрыть") : t("Редагувати", "Редактировать")}</span>
        </button>
      </header>

      <AvatarUploader initials={initials} avatarUrl={avatarUrl} />

      {/* A plain div, not a <form> -- AddressBook below renders its own
          nested form for adding an address, and HTML forbids nesting
          <form> elements. */}
      <div className={`account-profile-form${editing ? " is-editing" : ""}`}>
        <form action={formAction}>
          <input type="hidden" name="locale" value={locale} />
          <input type="hidden" name="customerId" value={customerId} />
          <section className="account-form-card">
            <div className="account-form-card__heading">
              <span>
                <AccountUserIcon />
              </span>
              <div>
                <small>{t("Основне", "Основное")}</small>
                <h3>{t("Контактні дані", "Контактные данные")}</h3>
              </div>
            </div>
            <div className="account-fields">
              <label>
                <span>{t("Ім’я", "Имя")}</span>
                <input name="firstName" type="text" defaultValue={firstName} disabled={!editing} required />
              </label>
              <label>
                <span>{t("Прізвище", "Фамилия")}</span>
                <input name="lastName" type="text" defaultValue={lastName} disabled={!editing} required />
              </label>
              <label>
                <span>{t("Ім’я для відображення", "Отображаемое имя")}</span>
                <input name="displayName" type="text" defaultValue={displayName} disabled={!editing} required />
              </label>
              <label>
                <span>Email</span>
                <input name="email" type="email" defaultValue={email} disabled={!editing} required />
              </label>
            </div>
          </section>

          <div className="account-profile-actions" hidden={!editing}>
            <button type="button" onClick={() => setEditing(false)}>
              {t("Скасувати", "Отменить")}
            </button>
            <button className="button button--dark" type="submit" disabled={pending}>
              {pending ? t("Зберігаємо...", "Сохраняем...") : t("Зберегти зміни", "Сохранить изменения")}
            </button>
          </div>
          <p className="account-form-status" aria-live="polite">
            {state.error}
          </p>
        </form>

        <AddressBook addresses={addresses} />
      </div>
    </section>
  );
}
