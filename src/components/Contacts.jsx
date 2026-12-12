import React from "react";
import {connect} from "react-redux";
import {get} from 'lodash';

const Contacts = (props) => {
  const locals = get(props, 'locals', {});

  return (
    <>
      <h1 className="page-title">{locals.navbar.contact}</h1>
      <div className="contact-card">
        <p className="text-muted">{locals.contactPage.textGeneral}</p>
        {locals.contactPage.myContactPhone &&
        <div className="row-line">
          <span aria-hidden="true">📞</span>
          <a href={`tel:${locals.contactPage.myContactPhone.replace(/[^\d+]/g, '')}`}>
            {locals.contactPage.myContactPhone}
          </a>
        </div>}
        <div className="row-line">
          <span aria-hidden="true">🕒</span>
          <span>{locals.contactPage.workTime}</span>
        </div>
        <div className="row-line">
          <span aria-hidden="true">💬</span>
          <a href="https://www.facebook.com/">Facebook</a>
        </div>
      </div>
    </>
  );
}

const mapStateToProps = state => ({
  locals: state.localization,
})

export default connect(mapStateToProps)(Contacts);
