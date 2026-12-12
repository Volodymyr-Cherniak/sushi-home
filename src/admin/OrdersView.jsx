import React, {useCallback, useEffect, useState} from "react";
import {adminApi} from "./api";

const STATUS = {
  new: {label: 'Нове', cls: 'st-new'},
  done: {label: 'Виконано', cls: 'st-done'},
  cancelled: {label: 'Скасовано', cls: 'st-cancelled'},
};
const FILTERS = [
  {id: 'new', label: 'Нові'},
  {id: 'done', label: 'Виконані'},
  {id: 'cancelled', label: 'Скасовані'},
  {id: 'all', label: 'Усі'},
];
const MONTHS = ['січень', 'лютий', 'березень', 'квітень', 'травень', 'червень', 'липень', 'серпень', 'вересень', 'жовтень', 'листопад', 'грудень'];

const monthLabel = (m) => `${MONTHS[Number(m.slice(5, 7)) - 1]} ${m.slice(0, 4)}`;
const timeLabel = (iso) => new Date(iso).toLocaleString('uk-UA', {
  day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit',
});

const REFRESH_MS = 60e3;

// Order history. Stays mounted (hidden) while other tabs are open,
// so the "new orders" counter on the tab keeps updating.
const OrdersView = ({active, onNewCount, onSessionLost}) => {
  const [data, setData] = useState({months: [], month: null, orders: []});
  const [month, setMonth] = useState(null);
  const [filter, setFilter] = useState('new');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [busyKey, setBusyKey] = useState(null);

  const load = useCallback(async () => {
    const res = await adminApi(`admin-orders${month ? `?month=${month}` : ''}`);
    if (res.status === 401) return onSessionLost();
    setLoading(false);
    if (!res.ok) return setError('Не вдалося завантажити замовлення. Спробуйте «Оновити».');
    setError('');
    setData(res);
  }, [month, onSessionLost]);

  useEffect(() => {
    load();
    const t = setInterval(() => {
      if (document.visibilityState === 'visible') load();
    }, REFRESH_MS);
    return () => clearInterval(t);
  }, [load]);

  // new orders of the latest month for the tab badge
  useEffect(() => {
    if (!data.month || (data.months[0] && data.month !== data.months[0])) return;
    onNewCount(data.orders.filter(o => o.status === 'new').length);
  }, [data, onNewCount]);

  const changeStatus = async (order, status) => {
    if (status === 'cancelled' && !window.confirm(`Скасувати замовлення №${order.code}?`)) return;
    setBusyKey(order.key);
    const res = await adminApi('admin-orders', {method: 'PATCH', body: {key: order.key, status}});
    setBusyKey(null);
    if (res.status === 401) return onSessionLost();
    if (!res.ok) return setError('Не вдалося змінити статус. Спробуйте ще раз.');
    setData(d => ({...d, orders: d.orders.map(o => (o.key === order.key ? res.order : o))}));
  };

  const remove = async (order) => {
    if (!window.confirm(`Видалити замовлення №${order.code} з історії назавжди? Його не буде і в аналітиці.`)) return;
    setBusyKey(order.key);
    const res = await adminApi('admin-orders', {method: 'DELETE', body: {key: order.key}});
    setBusyKey(null);
    if (res.status === 401) return onSessionLost();
    // 404: already deleted (e.g. from another device) - just drop it from the list too
    if (!res.ok && res.status !== 404) return setError('Не вдалося видалити. Спробуйте ще раз.');
    setData(d => ({...d, orders: d.orders.filter(o => o.key !== order.key)}));
  };

  if (!active) return null;

  const counts = FILTERS.reduce((acc, f) => ({
    ...acc, [f.id]: f.id === 'all' ? data.orders.length : data.orders.filter(o => o.status === f.id).length,
  }), {});
  const shown = filter === 'all' ? data.orders : data.orders.filter(o => o.status === filter);

  return (
    <>
      <div className="adm-section-head">
        <div>
          <h2>Замовлення</h2>
          <p className="text-muted mb-0">Оновлюється автоматично щохвилини</p>
        </div>
        <button className="btn btn-ghost" onClick={load}>↻ Оновити</button>
      </div>

      {data.months.length > 1 &&
      <div className="adm-chips mb-2">
        {data.months.map(m => (
          <button key={m} className={m === data.month ? 'active' : ''} onClick={() => setMonth(m)}>{monthLabel(m)}</button>
        ))}
      </div>}

      <div className="adm-chips mb-3">
        {FILTERS.map(f => (
          <button key={f.id} className={f.id === filter ? 'active' : ''} onClick={() => setFilter(f.id)}>
            {f.label} <span className="cnt">{counts[f.id]}</span>
          </button>
        ))}
      </div>

      {error && <div className="alert alert-danger">{error}</div>}
      {loading && <div className="text-center py-5"><div className="spinner-border"/></div>}

      {!loading && !shown.length &&
      <div className="adm-card text-center text-muted">
        {data.orders.length ? 'Тут порожньо.' : 'Замовлень ще немає. Вони з\'являться тут одразу після оформлення на сайті.'}
      </div>}

      <div className="adm-list">
        {shown.map(o => (
          <div key={o.key} className={`adm-card adm-order-card ${STATUS[o.status].cls}`}>
            <div className="adm-order-head">
              <div>
                <strong>№{o.code}</strong>
                <span className="text-muted ms-2">{timeLabel(o.createdAt)}</span>
              </div>
              <div className="d-flex align-items-center gap-2">
                <span className={`adm-status ${STATUS[o.status].cls}`}>{STATUS[o.status].label}</span>
                <button className="btn-icon adm-del" aria-label="Видалити замовлення" title="Видалити з історії"
                        disabled={busyKey === o.key} onClick={() => remove(o)}>🗑</button>
              </div>
            </div>

            {o.anonymized
              ? <p className="text-muted small mb-2">Дані клієнта видалено (минуло понад 12 місяців).</p>
              : <div className="adm-order-client">
                <span>{o.name}</span>
                <a href={`tel:${o.phone.replace(/[^\d+]/g, '')}`}>{o.phone}</a>
              </div>}

            <ul className="adm-order-items">
              {o.items.map(it => (
                <li key={it.id}><span>{it.name} × {it.count}</span><span>{it.sum} ₴</span></li>
              ))}
            </ul>

            {(o.sticks || o.comment) &&
            <div className="adm-order-note">
              {o.sticks && <div>🥢 Палички: {o.sticks}</div>}
              {o.comment && <div>💬 {o.comment}</div>}
            </div>}

            <div className="adm-order-foot">
              <strong className="fs-5">{o.total} ₴</strong>
              <div className="d-flex gap-2">
                {o.status === 'new' && <>
                  <button className="btn btn-ghost btn-sm" disabled={busyKey === o.key}
                          onClick={() => changeStatus(o, 'cancelled')}>Скасувати</button>
                  <button className="btn btn-accent btn-sm" disabled={busyKey === o.key}
                          onClick={() => changeStatus(o, 'done')}>✓ Виконано</button>
                </>}
                {o.status !== 'new' &&
                <button className="btn btn-ghost btn-sm" disabled={busyKey === o.key}
                        onClick={() => changeStatus(o, 'new')}>Повернути в нові</button>}
              </div>
            </div>
          </div>
        ))}
      </div>
    </>
  );
};

export default OrdersView;
