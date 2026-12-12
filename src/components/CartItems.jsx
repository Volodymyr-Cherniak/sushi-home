import React, {useState} from "react";
import {connect} from "react-redux";
import {Link} from "react-router-dom";
import {clearCart, decrementCount, deleteItem, incrementCount, pageItemById} from "../redux/actions";
import CartItem from "./CartItem";
import Checkout from "./Checkout";
import {get} from 'lodash';
import sendOrder from "../senders/order";
import {whatsappOrderUrl} from "../senders/whatsapp";

const CartItems = (props) => {
  const {incrementCount, decrementCount, deleteItem, clearCart, pageItemById} = props;

  const itemsInCart = get(props, 'itemsInCart', []);
  const locals = get(props, 'locals', {});

  const [success, setSuccess] = useState(false);
  const [modal, setModal] = useState(false);

  const toggle = () => setModal(!modal);

  // sends the order to Telegram; throws if it failed (Checkout shows the error)
  const placeOrder = async (args) => {
    await sendOrder(args, itemsInCart, props.english ? 'eng' : 'ukr');
    setSuccess(true);
    clearCart();
  }

  const sumAllItems = itemsInCart.reduce((acc, curr) => acc + curr.sum, 0);

  if (!itemsInCart[0] && success === false) {
    return (
      <div className="empty-state">
        <span className="emoji" aria-hidden="true">🥢</span>
        <h5 className="mb-3">{locals.cartPage.textGeneral}</h5>
        <Link to='/' className='btn btn-accent'>{locals.buttons.backToHome}</Link>
      </div>
    )
  }


  if (success === true && !itemsInCart[0]) {
    return (
      <div className="done-state">
        <span className="emoji" aria-hidden="true">🎉</span>
        <h5 className="mb-3">{locals.cartPage.textFinish}</h5>
        <Link to='/' className='btn btn-ghost'>{locals.buttons.backToHome}</Link>
      </div>
    )
  }

  return (
    <>
      <h1 className="page-title">{locals.navbar.cart}</h1>
      <div className="cart-layout">
        <div className="cart-list">
          {
            itemsInCart.map(el =>
              <CartItem key={el.id}
                        itemInCart={el}
                        incrementCount={incrementCount}
                        decrementCount={decrementCount}
                        deleteItem={deleteItem}
                        openItemPage={pageItemById}
                        locals={locals}
              />
            )
          }
        </div>

        <aside className="summary">
          <div className="total">
            <span>{locals.cartPage.total}</span>
            <strong>{sumAllItems} ₴</strong>
          </div>
          <button className='btn btn-accent btn-lg w-100 mb-2' onClick={toggle}>
            {`${locals.buttons.checkout} ${sumAllItems} ₴`}
          </button>
          <button className='btn btn-ghost w-100' onClick={() => clearCart()}>{locals.buttons.clearCart}</button>
        </aside>
      </div>

      <Checkout toggle={toggle} modal={modal} onSubmit={placeOrder}
                whatsappUrl={(args) => whatsappOrderUrl(args, itemsInCart, props.content)}
                locals={locals}/>
    </>
  );
}

const mapStateToProps = state => ({
  itemsInCart: state.inCart,
  locals: state.localization,
  content: state.content,
  english: state.english,
});

const mapDispatchToProps = dispatch => ({
  incrementCount: (args) => dispatch(incrementCount(args)),
  decrementCount: (args) => dispatch(decrementCount(args)),
  deleteItem: (args) => dispatch(deleteItem(args)),
  clearCart: () => dispatch(clearCart()),
  pageItemById: (id) => dispatch(pageItemById(id)),
});

export default connect(mapStateToProps, mapDispatchToProps)(CartItems);
