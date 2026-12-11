import {compose, legacy_createStore as createStore} from 'redux';
import reducer from './reducer.js';
import {loadState, saveState} from "./constants";

export const oldState = loadState();

const composeEnhancers =
  (typeof window !== 'undefined' && window.__REDUX_DEVTOOLS_EXTENSION_COMPOSE__) || compose;

const store = createStore(
  reducer,
  oldState,
  composeEnhancers(),
);

store.subscribe(() => {
  saveState(store.getState());
});

export default store;
