import { Router } from 'routes';
import urlParse from 'url-parse';
import _ from 'lodash';

import {
  startChangeRoute,
  completeChangeRoute,
  failChangeRoute,
  CALL_HISTORY_METHOD,
} from './actions';

export default () => {
  return next => (reducer, initialState, enhancer) => {
    const store = next(reducer, initialState, enhancer);
    const { dispatch } = store;

    Router.onRouteChangeStart = url => {
      dispatch(startChangeRoute(urlParse(url, true)));
    };

    Router.onRouteChangeComplete = url => {
      dispatch(completeChangeRoute(urlParse(url, true)));
    };

    Router.onRouteChangeError = err => {
      dispatch(failChangeRoute(err));
    };

    return {
      ...store,
      dispatch(action) {
        if (_.get(action, 'type') === CALL_HISTORY_METHOD) {
          const { method, args } = action.payload;

          if (method === 'goBack') {
            window.history.back();
          } else {
            try {
              Router[method](...args);
            } catch (e) {}
          }
        }

        store.dispatch(action);
        return action;
      },
    };
  };
};
