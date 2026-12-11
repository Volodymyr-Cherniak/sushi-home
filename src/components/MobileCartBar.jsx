import React from "react";
import {Link, useLocation} from "react-router-dom";
import {connect} from "react-redux";
import {get} from 'lodash';

// Floating "go to cart" button, shown only on phones (see .mobile-cart-bar in App.css)
const MobileCartBar = (props) => {
  const itemsInCart = get(props, 'itemsInCart', []);
  const locals = get(props, 'locals', {});
  const {pathname} = useLocation();

  if (!itemsInCart.length || pathname === '/cart') return null;

  const count = itemsInCart.reduce((acc, el) => acc + el.count, 0);
  const sum = itemsInCart.reduce((acc, el) => acc + el.sum, 0);

  return (
    <Link to="/cart" className="mobile-cart-bar">
      <span>{locals.navbar.cart} · {count}</span>
      <span>{sum} ₴ →</span>
    </Link>
  );
}

const mapStateToProps = state => ({
  itemsInCart: state.inCart,
  locals: state.localization,
});

export default connect(mapStateToProps)(MobileCartBar);
