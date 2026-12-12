import React, {useCallback, useEffect, useMemo, useState} from "react";
import {Link} from "react-router-dom";
import {adminApi} from "./api";
import MenuEditor from "./MenuEditor";
import TextsEditor from "./TextsEditor";
import OrdersView from "./OrdersView";
import "./admin.css";

const ERRORS = {
  wrong: 'Невірний пароль.',
  too_many: 'Забагато спроб. Зачекайте 15 хвилин і спробуйте знову.',
  config: 'Пароль адмінки ще не задано. Додайте ADMIN_PASSWORD (мінімум 8 символів) у змінні Netlify.',
};

const Login = ({onLogin, configured}) => {
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(configured ? '' : ERRORS.config);

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    setError('');
    const res = await adminApi('admin-auth', {method: 'POST', body: {password}});
    setBusy(false);
    if (res.ok) onLogin();
    else setError(ERRORS[res.error] || 'Не вдалося увійти. Спробуйте ще раз.');
  };

  return (
    <div className="adm-center">
      <form className="adm-card adm-login" onSubmit={submit}>
        <div className="adm-brand"><span className="brand-mark">🍣</span> Sushi-Home</div>
        <h1>Вхід в адмінку</h1>
        <label className="form-label" htmlFor="adm-pass">Пароль</label>
        <input id="adm-pass" className="form-control mb-3" type="password" autoComplete="current-password"
               value={password} onChange={e => setPassword(e.target.value)} autoFocus/>
        {error && <div className="alert alert-danger py-2">{error}</div>}
        <button className="btn btn-accent w-100" disabled={busy || !password}>
          {busy ? 'Перевіряємо…' : 'Увійти'}
        </button>
        <Link to="/" className="adm-back">← На сайт</Link>
      </form>
    </div>
  );
};

const SAVE_ERRORS = {
  auth: 'Сесія закінчилась. Увійдіть знову. Ваші зміни на цій сторінці збережуться, поки ви її не закриєте.',
  save: 'Не вдалося зберегти. Спробуйте ще раз за хвилину.',
};

const Dashboard = ({onLogout, onSessionLost}) => {
  const [saved, setSaved] = useState(null);   // what is on the site now
  const [draft, setDraft] = useState(null);   // what the manager is editing
  const [tab, setTab] = useState('orders');
  const [newOrders, setNewOrders] = useState(0);
  const ordersSessionLost = useCallback(() => onSessionLost(), [onSessionLost]);
  const [status, setStatus] = useState({busy: false, error: '', done: false});

  const load = async () => {
    const res = await adminApi('admin-content');
    if (res.status === 401) return onSessionLost();
    if (res.ok) {
      setSaved(res.content);
      setDraft(res.content);
    } else {
      setStatus({busy: false, error: 'Не вдалося завантажити меню. Оновіть сторінку.', done: false});
    }
  };

  useEffect(() => {
    load();
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const dirty = useMemo(() => saved && JSON.stringify(saved) !== JSON.stringify(draft), [saved, draft]);

  // warn before closing the tab with unsaved changes
  useEffect(() => {
    if (!dirty) return undefined;
    const onLeave = (e) => { e.preventDefault(); e.returnValue = ''; };
    window.addEventListener('beforeunload', onLeave);
    return () => window.removeEventListener('beforeunload', onLeave);
  }, [dirty]);

  const save = async () => {
    setStatus({busy: true, error: '', done: false});
    const res = await adminApi('admin-content', {method: 'PUT', body: {content: draft}});
    if (res.ok) {
      setSaved(res.content);
      setDraft(res.content);
      setStatus({busy: false, error: '', done: true});
      setTimeout(() => setStatus(st => ({...st, done: false})), 3000);
    } else {
      setStatus({busy: false, error: SAVE_ERRORS[res.error] || SAVE_ERRORS.save, done: false});
      if (res.status === 401) onSessionLost(true);
    }
  };

  const discard = () => {
    if (window.confirm('Скасувати всі незбережені зміни?')) setDraft(saved);
  };

  return (
    <div className="adm">
      <header className="adm-top">
        <div className="adm-brand"><span className="brand-mark">🍣</span> Адмінка</div>
        <div className="d-flex gap-2">
          <a className="btn btn-ghost btn-sm" href="/" target="_blank" rel="noreferrer">Сайт ↗</a>
          <button className="btn btn-ghost btn-sm" onClick={onLogout}>Вийти</button>
        </div>
      </header>

      <nav className="adm-tabs">
        <button className={tab === 'orders' ? 'active' : ''} onClick={() => setTab('orders')}>
          Замовлення{newOrders > 0 && <span className="adm-tab-badge">{newOrders}</span>}
        </button>
        <button className={tab === 'menu' ? 'active' : ''} onClick={() => setTab('menu')}>Меню</button>
        <button className={tab === 'texts' ? 'active' : ''} onClick={() => setTab('texts')}>Тексти</button>
      </nav>

      <main className="adm-main">
        {status.error && <div className="alert alert-danger">{status.error}</div>}
        <OrdersView active={tab === 'orders'} onNewCount={setNewOrders} onSessionLost={ordersSessionLost}/>
        {!draft && !status.error && tab !== 'orders' && <div className="text-center py-5"><div className="spinner-border"/></div>}
        {draft && tab === 'menu' &&
          <MenuEditor items={draft.items} onChange={items => setDraft({...draft, items})}/>}
        {draft && tab === 'texts' &&
          <TextsEditor texts={draft.texts} saved={saved.texts} onChange={texts => setDraft({...draft, texts})}/>}
      </main>

      {(dirty || status.done) &&
      <div className={status.done && !dirty ? 'adm-savebar done' : 'adm-savebar'}>
        {status.done && !dirty
          ? <span>✅ Збережено. Зміни вже на сайті.</span>
          : <>
            <span>Є незбережені зміни</span>
            <div className="d-flex gap-2">
              <button className="btn btn-ghost btn-sm" onClick={discard} disabled={status.busy}>Скасувати</button>
              <button className="btn btn-accent btn-sm" onClick={save} disabled={status.busy}>
                {status.busy ? 'Зберігаємо…' : 'Зберегти'}
              </button>
            </div>
          </>}
      </div>}
    </div>
  );
};

const AdminApp = () => {
  const [state, setState] = useState({loading: true, loggedIn: false, configured: true});

  const check = async () => {
    const res = await adminApi('admin-auth');
    setState({loading: false, loggedIn: !!res.loggedIn, configured: res.configured !== false});
  };

  useEffect(() => {
    check();
  }, []);

  const logout = async () => {
    await adminApi('admin-auth', {method: 'DELETE'});
    setState(s => ({...s, loggedIn: false}));
  };

  // keepPage: the session expired during saving - show the error, don't throw the edits away
  const sessionLost = useCallback((keepPage) => {
    if (!keepPage) setState(s => ({...s, loggedIn: false}));
  }, []);

  if (state.loading) return <div className="adm-center"><div className="spinner-border"/></div>;
  if (!state.loggedIn) return <Login configured={state.configured} onLogin={check}/>;
  return <Dashboard onLogout={logout} onSessionLost={sessionLost}/>;
};

export default AdminApp;
