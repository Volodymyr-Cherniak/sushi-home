import React, {useEffect, useState} from "react";
import {Link} from "react-router-dom";
import {adminApi} from "./api";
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

  if (state.loading) return <div className="adm-center"><div className="spinner-border"/></div>;
  if (!state.loggedIn) return <Login configured={state.configured} onLogin={check}/>;

  return (
    <div className="adm">
      <header className="adm-top">
        <div className="adm-brand"><span className="brand-mark">🍣</span> Адмінка</div>
        <div className="d-flex gap-2">
          <a className="btn btn-ghost btn-sm" href="/" target="_blank" rel="noreferrer">Відкрити сайт</a>
          <button className="btn btn-ghost btn-sm" onClick={logout}>Вийти</button>
        </div>
      </header>
      <main className="adm-main">
        <div className="adm-card">
          <h2>Ви увійшли ✅</h2>
          <p className="mb-0 text-muted">Тут з'явиться редагування меню та текстів.</p>
        </div>
      </main>
    </div>
  );
};

export default AdminApp;
