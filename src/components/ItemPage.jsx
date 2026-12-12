import React, {useEffect} from "react";
import {connect} from "react-redux";
import {Link, Navigate, useParams} from "react-router-dom";
import {addToCart, clearCurrentItem, pageItemById} from "../redux/actions";
import {get} from "lodash";

const ItemPage = (props) => {
  const {addToCart, pageItemById, clearCurrentItem, sushiItems} = props;
  const id = Number(useParams().id);

  // the item comes from the URL, so reloading /item/5 keeps you on the item
  const currentItem = sushiItems.find(el => el.id === id);

  useEffect(() => {
    if (currentItem) pageItemById(id);
    return () => clearCurrentItem();
  }, [id]); // eslint-disable-line react-hooks/exhaustive-deps

  if (!currentItem) return <Navigate to="/" replace/>

  const {name, img, text, price, weight, currency} = currentItem;
  const inCart = get(props, 'inCart', []);
  const locals = get(props, 'locals', {});
  const inCartBtn = get(locals, 'buttons.inCart', '');

  const itemsInCart = inCart.find(el => el.id === id);
  const buttonText = itemsInCart ? `+ ${inCartBtn} (${itemsInCart.count})` : `+ ${inCartBtn}`;

  return (
    <>
      <Link to="/" className="back-link">← {locals.navbar.menuItems}</Link>
      <div className="item-page">
        <div className="row g-0">
          <div className="col-md-7">
            <img src={img} alt={name}/>
          </div>
          <div className="col-md-5">
            <div className="info">
              <h1>{name}</h1>
              <p className="ingredients">{text}</p>
              {weight && <p><span className="weight ms-0">{weight}</span></p>}
              <div className="buy">
                <span className="price fs-3">{price} {currency}</span>
                <button className={itemsInCart ? 'btn btn-incart btn-lg' : 'btn btn-accent btn-lg'}
                        onClick={() => addToCart(currentItem)}>
                  {buttonText}
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}

const mapStateToProps = state => ({
  sushiItems: state.sushiItems,
  inCart: state.inCart,
  locals: state.localization,
})
const mapDispatchToProps = dispatch => ({
  addToCart: (args) => dispatch(addToCart(args)),
  pageItemById: (id) => dispatch(pageItemById(id)),
  clearCurrentItem: () => dispatch(clearCurrentItem()),
});

export default connect(mapStateToProps, mapDispatchToProps)(ItemPage);
