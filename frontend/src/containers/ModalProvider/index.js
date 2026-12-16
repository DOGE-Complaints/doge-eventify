import ModalProvider from './Provider';
import reducer from './reducer';
import * as actions from './actions';
import * as selectors from './selectors';
import * as events from './events';
import * as interpolator from './interpolator';

export default ModalProvider;
export {
  reducer as modalProviderReducer,
  actions,
  selectors,
  events,
  interpolator,
};
