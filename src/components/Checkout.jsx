import React, {useEffect, useState} from "react";

const Checkout = (props) => {
  const {toggle, modal, onSubmit, whatsappUrl, locals} = props;

  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [sushiSticks, setSushiSticks] = useState('');
  const [info, setInfo] = useState('');
  const [website, setWebsite] = useState(''); // hidden trap for spam bots
  const [sending, setSending] = useState(false);
  const [error, setError] = useState(false);

  // Close on Escape and lock page scroll while the modal is open
  useEffect(() => {
    if (!modal) return;
    const onKey = (e) => e.key === 'Escape' && toggle();
    document.addEventListener('keydown', onKey);
    document.body.classList.add('modal-open');
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.classList.remove('modal-open');
    };
  }, [modal, toggle]);

  const submitButton = async () => {
    setSending(true);
    setError(false);
    try {
      await onSubmit({name, phone, sushiSticks, info, website});
      setName('');
      setPhone('');
      setSushiSticks('');
      setInfo('');
      toggle();
    } catch (err) {
      console.error(err);
      setError(true);
    } finally {
      setSending(false);
    }
  }

  const canSubmit = name.trim() !== '' && phone.replace(/\D/g, '').length >= 9;

  if (!modal) return null;

  return (
    <>
      <div className="modal d-block" tabIndex="-1" role="dialog" aria-modal="true" onClick={toggle}>
        <div className="modal-dialog modal-dialog-centered" onClick={e => e.stopPropagation()}>
          <div className="modal-content">
            <div className="modal-header">
              <h5 className="modal-title">{locals.checkoutPage.generalText}</h5>
              <button type="button" className="btn-close" aria-label="Close" onClick={toggle}/>
            </div>
            <div className="modal-body">
              <form>
                <div className="mb-3">
                  <label htmlFor="name" className="form-label">{locals.checkoutPage.name}</label>
                  <input id="name" className="form-control" type="text" name="name" value={name} required
                         onChange={e => setName(e.target.value)}
                         placeholder={locals.checkoutPage.namePlaceholder}/>
                </div>

                <div className="mb-3">
                  <label htmlFor="phone" className="form-label">{locals.checkoutPage.phone}</label>
                  <input id="phone" className="form-control" type="tel" name="phone" value={phone} required
                         onChange={e => setPhone(e.target.value)}
                         placeholder={locals.checkoutPage.phonePlaceholder}/>
                </div>

                <div className="mb-3">
                  <label htmlFor="fork" className="form-label">{locals.checkoutPage.stick}</label>
                  <input id="fork" className="form-control" type="number" name="number" value={sushiSticks}
                         onChange={e => setSushiSticks(e.target.value)}
                         placeholder={locals.checkoutPage.stickPlaceholder}/>
                </div>

                <div className="mb-3">
                  <label htmlFor="info" className="form-label">{locals.checkoutPage.optional}</label>
                  <textarea id="info" className="form-control" name="info" value={info}
                            onChange={e => setInfo(e.target.value)}
                            placeholder={locals.checkoutPage.optionalPlaceholder}/>
                </div>
                <input type="text" name="website" value={website} tabIndex="-1" autoComplete="off"
                       onChange={e => setWebsite(e.target.value)}
                       style={{position: 'absolute', left: '-9999px'}} aria-hidden="true"/>
              </form>

              {error &&
              <div className="alert alert-danger mb-0" role="alert">
                {locals.cartPage.sendError}
                <div className="mt-2">
                  <a className="btn btn-success btn-sm" target="_blank" rel="noreferrer"
                     href={whatsappUrl({name, phone, sushiSticks, info})}>
                    {locals.buttons.whatsapp}
                  </a>
                </div>
              </div>}
            </div>
            <div className="modal-footer">
              <button type="button" className="btn btn-accent" onClick={submitButton} disabled={!canSubmit || sending}>
                {sending ? locals.buttons.sending : locals.buttons.checkoutOrder}
              </button>
              <button type="button" className="btn btn-ghost" onClick={toggle}>{locals.buttons.cancel}</button>
            </div>
          </div>
        </div>
      </div>
      <div className="modal-backdrop show"/>
    </>
  );
}

export default Checkout;
