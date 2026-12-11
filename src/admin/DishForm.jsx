import React, {useEffect, useRef, useState} from "react";
import {adminApi} from "./api";
import {resizeImage} from "./imageResize";

const UPLOAD_ERRORS = {
  type: 'Це не схоже на фото. Підійдуть JPG, PNG або WebP.',
  too_big: 'Фото завелике.',
  auth: 'Сесія закінчилась. Увійдіть знову.',
};

// Edit (or create) one dish. Works as a bottom sheet on phones, a dialog on desktop.
const DishForm = ({dish, isNew, onApply, onClose}) => {
  const [d, setD] = useState(dish);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState('');
  const fileRef = useRef(null);

  useEffect(() => {
    const onKey = (e) => e.key === 'Escape' && onClose();
    document.addEventListener('keydown', onKey);
    document.body.classList.add('modal-open');
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.classList.remove('modal-open');
    };
  }, [onClose]);

  const set = (path, value) => setD(prev => {
    const next = {...prev};
    if (path.length === 2) next[path[0]] = {...prev[path[0]], [path[1]]: value};
    else next[path[0]] = value;
    return next;
  });

  const upload = async (e) => {
    const file = e.target.files && e.target.files[0];
    e.target.value = '';
    if (!file) return;
    setError('');
    setUploading(true);
    try {
      const blob = await resizeImage(file);
      const res = await adminApi('admin-upload', {method: 'POST', body: blob});
      if (res.ok) set(['img'], res.url);
      else setError(UPLOAD_ERRORS[res.error] || 'Не вдалося завантажити фото.');
    } catch (err) {
      setError(UPLOAD_ERRORS.type);
    }
    setUploading(false);
  };

  const problems = [];
  if (!d.name.ukr.trim()) problems.push('назву українською');
  if (!(Number(d.price) > 0)) problems.push('ціну');

  const apply = () => {
    if (problems.length) return;
    onApply({...d, price: Number(d.price), weight: Number(d.weight) || 0});
  };

  return (
    <>
      <div className="modal d-block" role="dialog" aria-modal="true" onClick={onClose}>
        <div className="modal-dialog modal-dialog-centered modal-lg modal-dialog-scrollable" onClick={e => e.stopPropagation()}>
          <div className="modal-content">
            <div className="modal-header">
              <h5 className="modal-title">{isNew ? 'Нова страва' : 'Редагування страви'}</h5>
              <button type="button" className="btn-close" aria-label="Закрити" onClick={onClose}/>
            </div>

            <div className="modal-body">
              <div className="adm-photo">
                <div className="adm-photo-img">
                  {d.img ? <img src={d.img} alt=""/> : <span>Без фото</span>}
                </div>
                <div>
                  <input ref={fileRef} type="file" accept="image/*" hidden onChange={upload}/>
                  <button type="button" className="btn btn-ghost" disabled={uploading}
                          onClick={() => fileRef.current.click()}>
                    {uploading ? 'Завантажуємо…' : d.img ? 'Замінити фото' : 'Завантажити фото'}
                  </button>
                  <div className="form-text">З телефона можна одразу сфотографувати.</div>
                </div>
              </div>
              {error && <div className="alert alert-danger py-2">{error}</div>}

              <div className="row g-3">
                <div className="col-md-6">
                  <label className="form-label" htmlFor="f-name-ukr">Назва (українською) *</label>
                  <input id="f-name-ukr" className="form-control" value={d.name.ukr}
                         onChange={e => set(['name', 'ukr'], e.target.value)}/>
                </div>
                <div className="col-md-6">
                  <label className="form-label" htmlFor="f-name-eng">Назва (англійською)</label>
                  <input id="f-name-eng" className="form-control" value={d.name.eng}
                         onChange={e => set(['name', 'eng'], e.target.value)}/>
                </div>
                <div className="col-md-6">
                  <label className="form-label" htmlFor="f-text-ukr">Склад (українською)</label>
                  <textarea id="f-text-ukr" className="form-control" rows="3" value={d.text.ukr}
                            onChange={e => set(['text', 'ukr'], e.target.value)}/>
                </div>
                <div className="col-md-6">
                  <label className="form-label" htmlFor="f-text-eng">Склад (англійською)</label>
                  <textarea id="f-text-eng" className="form-control" rows="3" value={d.text.eng}
                            onChange={e => set(['text', 'eng'], e.target.value)}/>
                </div>
                <div className="col-6 col-md-3">
                  <label className="form-label" htmlFor="f-price">Ціна, ₴ *</label>
                  <input id="f-price" className="form-control" type="number" inputMode="decimal" min="0" step="1"
                         value={d.price} onChange={e => set(['price'], e.target.value)}/>
                </div>
                <div className="col-6 col-md-3">
                  <label className="form-label" htmlFor="f-weight">Вага, г</label>
                  <input id="f-weight" className="form-control" type="number" inputMode="numeric" min="0" step="1"
                         value={d.weight || ''} onChange={e => set(['weight'], e.target.value)}/>
                </div>
                <div className="col-md-6 d-flex align-items-end">
                  <div className="form-check form-switch adm-switch">
                    <input id="f-hidden" className="form-check-input" type="checkbox" role="switch"
                           checked={d.hidden} onChange={e => set(['hidden'], e.target.checked)}/>
                    <label className="form-check-label" htmlFor="f-hidden">Стоп-лист (сховати з меню)</label>
                  </div>
                </div>
              </div>
            </div>

            <div className="modal-footer">
              {problems.length > 0 && <span className="text-danger small me-auto">Заповніть {problems.join(' і ')}.</span>}
              <button type="button" className="btn btn-ghost" onClick={onClose}>Скасувати</button>
              <button type="button" className="btn btn-accent" disabled={problems.length > 0 || uploading} onClick={apply}>
                {isNew ? 'Додати' : 'Готово'}
              </button>
            </div>
          </div>
        </div>
      </div>
      <div className="modal-backdrop show"/>
    </>
  );
};

export default DishForm;
