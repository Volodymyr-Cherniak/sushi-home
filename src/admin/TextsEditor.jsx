import React from "react";

// Editable site texts, Ukrainian and English side by side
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

const TextsEditor = ({texts, onChange}) => {
  const set = (lang, section, key, value) => onChange({
    ...texts,
    [lang]: {...texts[lang], [section]: {...texts[lang][section], [key]: value}},
  });

  return (
    <>
      <div className="adm-section-head">
        <div>
          <h2>Тексти сайту</h2>
          <p className="text-muted mb-0">Банер на головній, футер і сторінка контактів</p>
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
              return (
                <div key={lang}>
                  <label className="form-label small text-muted" htmlFor={id}>{lang === 'ukr' ? 'Українською' : 'Англійською'}</label>
                  <Field id={id} className="form-control" rows={f.long ? 2 : undefined}
                         value={texts[lang][f.section][f.key]}
                         onChange={e => set(lang, f.section, f.key, e.target.value)}/>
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
