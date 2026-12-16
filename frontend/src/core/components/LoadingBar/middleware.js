import { showLoading, hideLoading } from 'react-redux-loading-bar';

const defaultRouterActionTypes = [
  'ROUTE_CHANGE_START',
  'ROUTE_CHANGE_COMPLETE',
  'ROUTE_CHANGE_FAIL',
];

export default function loadingBarMiddleware(config = {}) {
  const routerActionTypes =
    config.routerActionTypes || defaultRouterActionTypes;

  return ({ dispatch }) => next => action => {
    if (action.type) {
      const [START, COMPLETE, FAIL] = routerActionTypes;
      const isStart = new RegExp(`${START}$`, 'g');
      const isComplete = new RegExp(`${COMPLETE}$`, 'g');
      const isFail = new RegExp(`${FAIL}$`, 'g');

      if (action.type.match(isStart)) {
        dispatch(showLoading());
      } else if (action.type.match(isComplete) || action.type.match(isFail)) {
        dispatch(hideLoading());
      }
    }

    return next(action);
  };
}
