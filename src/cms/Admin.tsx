import { useState, type FormEvent } from 'react';
import { createRoot } from 'react-dom/client';
import { openSite, type Snapshot } from './github';
import { enrolled, enroll, unlock, forget } from './vault';
import { Editor } from './Editor';
import { LanguageContext, type Language, errors, useT } from './i18n';
import logo from '../../favicon.svg';
import './admin.css';

function Login({ onOpen }: { onOpen: (token: string, snapshot: Snapshot) => void }) {
  const t = useT(),
    [known, setKnown] = useState(enrolled),
    [busy, setBusy] = useState(false),
    [error, setError] = useState('');
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget,
      data = new FormData(form),
      password = String(data.get('password'));
    setBusy(true);
    setError('');
    try {
      let token = String(data.get('token') || '').trim();
      if (known) {
        try {
          token = await unlock(password);
        } catch {
          throw Error('password');
        }
      }
      const snapshot = await openSite(token);
      if (!known) await enroll(token, password);
      form.reset();
      onOpen(token, snapshot);
    } catch (e) {
      setError(e instanceof Error && errors[e.message] ? e.message : 'github');
    } finally {
      setBusy(false);
    }
  }
  return (
    <main className="login">
      <h1>
        {known
          ? t('Вход в редактор', 'Editor sign-in')
          : t('Подключение редактора', 'Connect the editor')}
      </h1>
      <p>
        {known
          ? t('Введите пароль этого браузера.', 'Enter the password for this browser.')
          : t(
              'Подключите ваш аккаунт GitHub один раз на этом устройстве. Затем входите по паролю.',
              'Connect your GitHub account once on this device. Then use your password to sign in.',
            )}
      </p>
      <form onSubmit={submit}>
        <fieldset disabled={busy} className="editor-body">
          {!known && (
            <>
              <details className="guide" open>
                <summary>{t('Где взять ключ GitHub', 'How to get your GitHub key')}</summary>
                <ol>
                  <li>
                    <a
                      href="https://github.com/settings/personal-access-tokens/new?name=Olga+Feldman+CMS&target_name=linzzafeldman&contents=write"
                      rel="noreferrer"
                      target="_blank"
                    >
                      {t('Создайте ключ в GitHub', 'Create a key on GitHub')} ↗
                    </a>
                  </li>
                  <li>
                    {t(
                      'Выберите Only select repositories и репозиторий portfolio.',
                      'Choose Only select repositories and select portfolio.',
                    )}
                  </li>
                  <li>
                    {t(
                      'Укажите Contents → Read and write, выберите срок действия и нажмите Generate token.',
                      'Set Contents → Read and write, choose an expiry date and click Generate token.',
                    )}
                  </li>
                </ol>
              </details>
              <label>
                {t('Ключ GitHub', 'GitHub key')}
                <input
                  name="token"
                  type="password"
                  autoComplete="off"
                  required
                  spellCheck={false}
                  placeholder="github_pat_…"
                />
              </label>
            </>
          )}
          <label>
            {known
              ? t('Пароль', 'Password')
              : t('Придумайте пароль для этого устройства', 'Create a password for this device')}
            <input
              type="password"
              name="password"
              autoComplete={known ? 'current-password' : 'new-password'}
              minLength={known ? 1 : 12}
              required
            />
          </label>
          {!known && (
            <small>
              {t(
                'Минимум 12 символов. Ключ сохраняется в этом браузере в зашифрованном виде.',
                'Use at least 12 characters. The key is stored encrypted in this browser.',
              )}
            </small>
          )}
          <button className="primary" type="submit">
            {busy
              ? t('Проверка…', 'Checking…')
              : known
                ? t('Войти', 'Sign in')
                : t('Подключить и войти', 'Connect and sign in')}
          </button>
        </fieldset>
      </form>
      {error && (
        <p role="alert" className="error">
          {t(...errors[error])}
        </p>
      )}
      {known && (
        <button
          disabled={busy}
          onClick={() => {
            if (
              confirm(
                t(
                  'Удалить сохранённый ключ из этого браузера и подключиться заново?',
                  'Remove the saved key from this browser and reconnect?',
                ),
              )
            ) {
              forget();
              setKnown(false);
              setError('');
            }
          }}
        >
          {t('Подключить другой ключ', 'Reconnect with a new key')}
        </button>
      )}
    </main>
  );
}
function Admin() {
  const [lang, setLang] = useState<Language>(() =>
    localStorage.getItem('cms.language') === 'en' ? 'en' : 'ru',
  );
  const [session, setSession] = useState<{ token: string; initial: Snapshot } | null>(null);
  document.documentElement.lang = lang;
  document.title = lang === 'ru' ? 'Управление сайтом · Olga Feldman' : 'Site editor · Olga Feldman';
  return (
    <LanguageContext.Provider value={lang}>
      <header className="top">
        <a href="/" aria-label="Olga Feldman">
          <img src={logo} alt="" />
          Olga Feldman
        </a>
        <div role="group" aria-label={lang === 'ru' ? 'Язык интерфейса' : 'Interface language'}>
          {(['ru', 'en'] as const).map((code) => (
            <button
              key={code}
              lang={code}
              aria-pressed={lang === code}
              onClick={() => {
                setLang(code);
                localStorage.setItem('cms.language', code);
              }}
            >
              {code === 'ru' ? 'Русский' : 'English'}
            </button>
          ))}
        </div>
      </header>
      {session ? (
        <Editor {...session} logout={() => setSession(null)} />
      ) : (
        <Login onOpen={(token, initial) => setSession({ token, initial })} />
      )}
    </LanguageContext.Provider>
  );
}
createRoot(document.getElementById('root')!).render(<Admin />);
