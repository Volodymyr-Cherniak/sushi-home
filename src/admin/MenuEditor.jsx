import React, {useState} from "react";
import DishForm from "./DishForm";

const emptyDish = (id) => ({
  id, img: '', price: '', weight: '', hidden: false,
  name: {ukr: '', eng: ''}, text: {ukr: '', eng: ''},
});

// List of dishes: edit, add, delete, reorder, stop-list
const MenuEditor = ({items, onChange}) => {
  const [editing, setEditing] = useState(null); // {dish, isNew}

  const update = (id, patch) => onChange(items.map(it => (it.id === id ? {...it, ...patch} : it)));

  const move = (index, dir) => {
    const j = index + dir;
    if (j < 0 || j >= items.length) return;
    const next = [...items];
    [next[index], next[j]] = [next[j], next[index]];
    onChange(next);
  };

  const remove = (dish) => {
    if (window.confirm(`Видалити «${dish.name.ukr}»? Якщо страва тимчасово закінчилась, краще поставте її в стоп-лист.`)) {
      onChange(items.filter(it => it.id !== dish.id));
    }
  };

  const add = () => {
    const id = items.reduce((m, it) => Math.max(m, it.id), 0) + 1;
    setEditing({dish: emptyDish(id), isNew: true});
  };

  const apply = (dish) => {
    if (editing.isNew) onChange([...items, dish]);
    else update(dish.id, dish);
    setEditing(null);
  };

  const visible = items.filter(it => !it.hidden).length;

  return (
    <>
      <div className="adm-section-head">
        <div>
          <h2>Меню</h2>
          <p className="text-muted mb-0">{visible} на сайті · {items.length - visible} у стоп-листі</p>
        </div>
        <button className="btn btn-accent" onClick={add}>+ Додати страву</button>
      </div>

      <div className="adm-list">
        {items.map((it, i) => (
          <div key={it.id} className={it.hidden ? 'adm-dish is-hidden' : 'adm-dish'}>
            <div className="adm-order">
              <button className="btn-icon" aria-label="Вище" disabled={i === 0} onClick={() => move(i, -1)}>↑</button>
              <button className="btn-icon" aria-label="Нижче" disabled={i === items.length - 1} onClick={() => move(i, 1)}>↓</button>
            </div>

            <button className="adm-dish-main" onClick={() => setEditing({dish: it, isNew: false})}>
              <span className="adm-thumb">{it.img ? <img src={it.img} alt=""/> : '🍣'}</span>
              <span className="adm-dish-info">
                <strong>{it.name.ukr || 'Без назви'}</strong>
                <span>{it.price} ₴{it.weight ? ` · ${it.weight} г` : ''}</span>
                {it.hidden && <span className="adm-badge">Стоп-лист</span>}
              </span>
            </button>

            <div className="adm-dish-actions">
              <div className="form-check form-switch adm-switch" title="Показувати на сайті">
                <input className="form-check-input" type="checkbox" role="switch" aria-label="Показувати на сайті"
                       checked={!it.hidden} onChange={e => update(it.id, {hidden: !e.target.checked})}/>
              </div>
              <button className="btn-icon" aria-label="Видалити" title="Видалити" onClick={() => remove(it)}>🗑</button>
            </div>
          </div>
        ))}
        {!items.length && <div className="adm-card text-center text-muted">Меню порожнє. Додайте першу страву.</div>}
      </div>

      {editing && <DishForm dish={editing.dish} isNew={editing.isNew} onApply={apply} onClose={() => setEditing(null)}/>}
    </>
  );
};

export default MenuEditor;
