import React from "react";

// Editable site texts, Ukrainian and English side by side.
// A field that differs from what is on the site is highlighted and marked
// "змінено" until it is saved; ↺ puts the saved text back.
const FIELDS = [
  {section: 'hero', key: 'badge', label: 'Банер: напис у плашці', hint: 'Напр. «Працюємо 24/7»'},
  {section: 'hero', key: 'title', label: 'Банер: заголовок'},
  {section: 'hero', key: 'subtitle', label: 'Банер: підзаголовок', long: true},
  {section: 'footer', key: 'tagline', label: 'Футер: короткий опис'},
  {section: 'footer', key: 'hours', label: 'Футер: години роботи'},
  {section: 'contactPage', key: 'textGeneral', label: 'Контакти: вступний текст'},
  {section: 'contactPage', key: 'workTime', label: 'Контакти: години роботи'},
  {section: 'contactPage', key: 'myContactPhone', label: 'Контакти: телефон', hint: 'Залиште порожнім, щоб не показувати номер'},
];

const TextsEditor = ({texts, saved, onChange}) => {
  const set = (lang, section, key, value) => onChange({
    ...texts,
    [lang]: {...texts[lang], [section]: {...texts[lang][section], [key]: value}},
  });

  const savedValue = (lang, f) => (saved ? saved[lang][f.section][f.key] : texts[lang][f.section][f.key]);
  const changedCount = FIELDS.reduce((n, f) =>
    n + ['ukr', 'eng'].filter(lang => texts[lang][f.section][f.key] !== savedValue(lang, f)).length, 0);

  return (
    <>
      <div className="adm-section-head">
        <div>
          <h2>Тексти сайту</h2>
          <p className="text-muted mb-0">
            Банер на головній, футер і сторінка контактів
            {changedCount > 0 && <span className="adm-changed-count"> · змінено полів: {changedCount}</span>}
          </p>
        </div>
      </div>

      <div className="adm-card">
        {FIELDS.map(f => (
          <div className="adm-text-row" key={`${f.section}.${f.key}`}>
            <div className="adm-text-label">
              <strong>{f.label}</strong>
              {f.hint && <span className="form-text d-block">{f.hint}</span>}
            </div>
            {['ukr', 'eng'].map(lang => {
              const id = `t-${f.section}-${f.key}-${lang}`;
              const Field = f.long ? 'textarea' : 'input';
              const value = texts[lang][f.section][f.key];
              const before = savedValue(lang, f);
              const changed = value !== before;
              return (
                <div key={lang} className={changed ? 'adm-field is-changed' : 'adm-field'}>
                  <div className="adm-field-label">
                    <label className="form-label small text-muted mb-0" htmlFor={id}>{lang === 'ukr' ? 'Українською' : 'Англійською'}</label>
                    {changed && <>
                      <span className="adm-changed-tag">змінено</span>
                      <button type="button" className="adm-revert" title={`Повернути: «${before || 'порожньо'}»`}
                              aria-label="Повернути збережений текст"
                              onClick={() => set(lang, f.section, f.key, before)}>↺</button>
                    </>}
                  </div>
                  <Field id={id} className="form-control" rows={f.long ? 2 : undefined}
                         value={value} aria-describedby={changed ? `${id}-was` : undefined}
                         onChange={e => set(lang, f.section, f.key, e.target.value)}/>
                  {changed && <div id={`${id}-was`} className="adm-was" title={before}>Було: {before || <em>порожньо</em>}</div>}
                </div>
              );
            })}
          </div>
        ))}
      </div>
    </>
  );
};

export default TextsEditor;
