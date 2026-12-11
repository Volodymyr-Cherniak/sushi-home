import React, {useEffect, useState} from "react"
import {Link, NavLink, useLocation} from "react-router-dom";
import {connect} from "react-redux";
import {get} from 'lodash';
import {changeLanguage} from "../redux/actions";

const NavBar = (props) => {
  const {changeLanguage} = props;

  const itemsInCart = get(props, 'itemsInCart', []);
  const locals = get(props, 'locals', {});
  const boolean = get(props, 'boolean', true);

  const [menuOpen, setMenuOpen] = useState(false);
  const location = useLocation();

  // close the phone menu after moving to another page
  useEffect(() => {
    setMenuOpen(false);
  }, [location.pathname]);

  const totalCount = itemsInCart.reduce((acc, curr) => acc + curr.count, 0);

  const links = [
    {to: '/', label: locals.navbar.menuItems, end: true},
    {to: '/contacts', label: locals.navbar.contact},
    {to: '/cart', label: locals.navbar.cart},
  ];

  return (
    <nav className="site-nav">
      <div className="container-lg">
        <div className="bar">
          <Link to="/" className="brand">
            <span className="brand-mark" aria-hidden="true">🍣</span>
            {locals.navbar.logo}
          </Link>

          <div className="nav-links">
            {links.map(l => <NavLink key={l.to} to={l.to} end={l.end}>{l.label}</NavLink>)}
          </div>

          <div className="nav-actions">
            <button className="btn btn-ghost btn-sm lang-btn" onClick={() => changeLanguage(boolean)}>
              {locals.buttons.language}
            </button>

            <Link to="/cart" className="btn-icon cart-btn" aria-label={locals.navbar.cart}>
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"
                   strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M6 7h12l-1 13H7L6 7z"/>
                <path d="M9 7a3 3 0 0 1 6 0"/>
              </svg>
              {totalCount > 0 && <span className="cart-badge">{totalCount}</span>}
            </Link>

            <button className="btn-icon burger" aria-label="Menu" aria-expanded={menuOpen}
                    onClick={() => setMenuOpen(!menuOpen)}>
              {menuOpen ? '✕' : '☰'}
            </button>
          </div>
        </div>

        <div className={menuOpen ? 'mobile-menu open' : 'mobile-menu'}>
          {links.map(l => <NavLink key={l.to} to={l.to} end={l.end}>{l.label}</NavLink>)}
        </div>
      </div>
    </nav>
  )
}

const mapStateToProps = state => ({
  itemsInCart: state.inCart,
  locals: state.localization,
  boolean: state.english,
})
const mapDispatchToProps = dispatch => ({
  changeLanguage: (boolean) => dispatch(changeLanguage(boolean)),
})

export default connect(mapStateToProps, mapDispatchToProps)(NavBar);
