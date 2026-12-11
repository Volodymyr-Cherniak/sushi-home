import React from "react";
import {Link} from "react-router-dom";
import {connect} from "react-redux";
import {get} from 'lodash';

const Footer = (props) => {
  const locals = get(props, 'locals', {});
  const f = locals.footer;

  return (
    <footer className="site-footer">
      <div className="container-lg">
        <div className="footer-grid">
          <div>
            <Link to="/" className="brand mb-3">
              <span className="brand-mark" aria-hidden="true">🍣</span>
              {locals.navbar.logo}
            </Link>
            <p className="mb-0">{f.tagline}</p>
          </div>

          <div>
            <h6>{f.navTitle}</h6>
            <ul>
              <li><Link to="/">{locals.navbar.menuItems}</Link></li>
              <li><Link to="/contacts">{locals.navbar.contact}</Link></li>
              <li><Link to="/cart">{locals.navbar.cart}</Link></li>
            </ul>
          </div>

          <div>
            <h6>{f.hoursTitle}</h6>
            <p className="mb-0">{f.hours}</p>
          </div>
        </div>

        <div className="footer-bottom">
          <span>© {new Date().getFullYear()} Sushi-Home. {f.rights}</span>
          <span>Made with 🍣 in Ukraine</span>
        </div>
      </div>
    </footer>
  );
}

const mapStateToProps = state => ({
  locals: state.localization,
});

export default connect(mapStateToProps)(Footer);
