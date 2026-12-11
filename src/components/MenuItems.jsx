import React from "react";
import Item from "./Item";
import {connect} from "react-redux";
import {addToCart, pageItemById} from "../redux/actions";
import {get} from 'lodash';


const MenuItems = (props) => {
  const sushiItems = get(props, 'sushiItems', []);
  const hero = get(props, 'locals.hero', {});

  const openItemPage = (id) => {
    props.pageItemById(id)
  }

  const addItemInCart = (args) => {
    props.addToCart(args);
  }

  return (
    <>
      <section className="hero">
        <span className="hero-badge">{hero.badge}</span>
        <h1>{hero.title}</h1>
        <p>{hero.subtitle}</p>
      </section>

      <div className="menu-grid">
        {sushiItems.map(el => <Item key={el.id}
                                    currentItem={el}
                                    openItemPage={openItemPage}
                                    addItemInCart={addItemInCart}
        />)}
      </div>
    </>
  );
}

const mapStateToProps = state => ({
  sushiItems: state.sushiItems,
  locals: state.localization,
});

const mapDispatchToProps = dispatch => ({
  pageItemById: (id) => dispatch(pageItemById(id)),
  addToCart: (args) => dispatch(addToCart(args)),
});


export default connect(mapStateToProps, mapDispatchToProps)(MenuItems);
