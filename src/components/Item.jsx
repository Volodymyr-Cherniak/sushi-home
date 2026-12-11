import React from "react";
import {Link} from "react-router-dom";
import {connect} from "react-redux";
import {get} from 'lodash';

const Item = (props) => {
  const {openItemPage, addItemInCart} = props;

  const currentItem = get(props, 'currentItem', {});
  const name = get(props, 'currentItem.name', '');
  const img = get(props, 'currentItem.img', '');
  const text = get(props, 'currentItem.text', '');
  const price = get(props, 'currentItem.price', 0);
  const weight = get(props, 'currentItem.weight', '');
  const id = get(props, 'currentItem.id', 0);
  const currency = get(props, 'currentItem.currency', '');
  const inCart = get(props, 'inCart', []);
  const locals = get(props, 'locals', {});

  const itemInCart = inCart.find(el => el.id === id);

  return (
    <article className="dish">
      <Link to={`/item/${id}`} className="dish-img" onClick={() => openItemPage(id)}>
        <img src={img} alt={name} loading="lazy"/>
      </Link>

      <div className="dish-main">
        <div className="dish-body">
          <h5 className="dish-title">
            <Link to={`/item/${id}`} onClick={() => openItemPage(id)}>{name}</Link>
          </h5>
          <p className="dish-text">{text}</p>
        </div>

        <div className="dish-foot">
          <div>
            <span className="price">{price} {currency}</span>
            {weight && <span className="weight">{weight}</span>}
          </div>
          <button className={itemInCart ? 'btn btn-incart' : 'btn btn-accent'}
                  onClick={() => addItemInCart(currentItem)}>
            {itemInCart ? `+ ${locals.buttons.inCart} (${itemInCart.count})` : `+ ${locals.buttons.inCart}`}
          </button>
        </div>
      </div>
    </article>
  );
}

const mapStateToProps = (state) => ({
  inCart: state.inCart,
  locals: state.localization,
});

export default connect(mapStateToProps)(Item);
