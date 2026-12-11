import React, {useEffect} from "react";
import {connect} from "react-redux";
import {Navigate, useParams} from "react-router-dom";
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
  const inCartBtn = get(props, 'locals.buttons.inCart', '');

  const itemsInCart = inCart.find(el => el.id === id);
  const buttonText = itemsInCart ? `${inCartBtn} ${itemsInCart.count}` : inCartBtn;

  return (
    <div className="card mb-3 mt-3">
      <div className="row g-0">
        <div className="col-lg-7">
          <img src={img} className="card-img" alt={name}/>
        </div>
        <div className="col-lg-5">
          <div className="card-body">
            <h5 className="card-title">{name}</h5>
            <p className="card-text">{text}</p>
            <p className="card-text"><small className="text-muted">{weight}</small></p>
            <div className="card-footer">
              <div className='row h-100'>
                <div className='col'>
                  <h5>{price + ' '}{currency}</h5>
                </div>
                <div className='col-auto'>
                  <button className={itemsInCart ? 'btn btn-warning' : 'btn btn-success'}
                          onClick={() => addToCart(currentItem)}>
                    {buttonText}
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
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
