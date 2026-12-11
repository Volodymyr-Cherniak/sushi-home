import {buildState} from "./reducer";

// Only the cart and the language are saved; menu texts always come from the code,
// so price or text changes reach people who visited the site before.
export const saveState = (state) => {
  try {
    const toSave = {
      english: state.english,
      inCart: state.inCart.map(({id, count}) => ({id, count})),
    };
    window.localStorage.setItem('app_state', JSON.stringify(toSave));
  } catch (err) {
    console.log(err);
  }
};

export const loadState = () => {
  try {
    const saved = JSON.parse(window.localStorage.getItem('app_state'));
    if (!saved) return undefined;
    return buildState({english: !!saved.english, inCart: Array.isArray(saved.inCart) ? saved.inCart : []});
  } catch (err) {
    return undefined;
  }
};
