import React from "react";
import {Link} from "react-router-dom";
import {get} from 'lodash';

const CartItem = (props) => {
  const {decrementCount, incrementCount, deleteItem, openItemPage} = props;

  const itemInCart = get(props, 'itemInCart', {});
  const locals = get(props, 'locals', {});
  const {img = '', name = '', count = 0, sum = 0, price = 0, currency = '', id = 0} = itemInCart;

  return (
    <div className="cart-row">
      <Link to={`/item/${id}`} onClick={() => openItemPage(id)}>
        <img src={img} alt={name}/>
      </Link>

      <div className="info">
        <Link to={`/item/${id}`} className="name" onClick={() => openItemPage(id)}>{name}</Link>
        <span className="unit">{price} {currency}</span>
      </div>

      <div className="stepper">
        <button className="btn-icon" aria-label="-1" disabled={count <= 1}
                onClick={() => decrementCount(itemInCart)}>−</button>
        <strong>{count}</strong>
        <button className="btn-icon" aria-label="+1" onClick={() => incrementCount(itemInCart)}>+</button>
      </div>

      <span className="sum">{sum} {currency}</span>

      <button className="btn-icon del" aria-label={locals.buttons.remove} title={locals.buttons.remove}
              onClick={() => deleteItem(itemInCart)}>✕</button>
    </div>
  );
}

export default CartItem;
