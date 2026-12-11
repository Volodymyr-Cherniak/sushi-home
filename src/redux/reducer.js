import {defaultContent, localizeItems, localizeTexts} from "../content/content";

// Builds the full state from the few things we actually need to remember
// plus the current content (menu and texts the manager edits)
export const buildState = ({english = false, inCart = [], content = defaultContent} = {}) => {
  const lang = english ? 'eng' : 'ukr';
  const items = localizeItems(content, lang);
  return {
    content,
    localization: localizeTexts(content, lang),
    sushiItems: items,
    currentItem: {},
    // cart items always take name/img/price from the current menu;
    // dishes removed or put on the stop-list drop out of the cart
    inCart: inCart
      .map(el => {
        const fresh = items.find(item => item.id === el.id);
        return fresh ? {...fresh, count: el.count, sum: fresh.price * el.count} : null;
      })
      .filter(Boolean),
    english,
  };
};

const initialState = buildState();

const sushiItems = (state = initialState, action) => {
  switch (action.type) {

    case 'OPEN_PAGE_BY_ID':
      return ({
        ...state,
        currentItem: state.sushiItems.find(el => el.id === action.payload) || {}
      });

    case 'ADD_ITEM_TO_CART': {
      const exist = state.inCart.some(el => el.id === action.payload.id);
      return {
        ...state,
        inCart: exist
          ? state.inCart.map(el => el.id === action.payload.id
            ? {...el, count: el.count + 1, sum: el.sum + action.payload.price}
            : el)
          : [...state.inCart, {...action.payload, count: 1, sum: action.payload.price}]
      };
    }

    case 'INCREMENT_COUNT':
      return {
        ...state,
        inCart: state.inCart.map(el => el.id === action.payload.id
          ? {...el, count: el.count + 1, sum: el.sum + action.payload.price}
          : el)
      }

    case 'DECREMENT_COUNT':
      return {
        ...state,
        inCart: state.inCart.map(el => el.id === action.payload.id && el.count > 1
          ? {...el, count: el.count - 1, sum: el.sum - action.payload.price}
          : el)
      }

    case 'DELETE_ITEM_IN_CART':
      return {
        ...state,
        inCart: state.inCart.filter(el => el.id !== action.payload.id)
      }

    case 'CLEAR_ITEMS_IN_CART':
      return {
        ...state,
        inCart: [],
      }

    case 'CLEAR_CURRENT_ITEM':
      return {
        ...state,
        currentItem: {},
      }

    case 'CHANGE_LANGUAGE': {
      // switch language but keep the cart (translated) and the opened item
      const next = buildState({english: !state.english, inCart: state.inCart, content: state.content});
      return {
        ...next,
        currentItem: next.sushiItems.find(el => el.id === state.currentItem.id) || {},
      };
    }

    case 'SET_CONTENT': {
      // fresh menu from the server; keep cart, language and the open item
      const next = buildState({english: state.english, inCart: state.inCart, content: action.payload});
      return {
        ...next,
        currentItem: next.sushiItems.find(el => el.id === state.currentItem.id) || {},
      };
    }

    default:
      return state;
  }
}

export default sushiItems;
