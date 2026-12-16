import MediaQuery from 'mediaquery';
import { setMobileDetect } from 'react-responsive-redux';

function getMediaType(matchMedia, mediaQueries) {
  // if there's no window
  if (typeof matchMedia === 'undefined') {
    return { phone: false, table: false, mobile: false, desktop: true };
  }

  // there is a window, so compute the true media type
  return Object.keys(mediaQueries).reduce((acc, query) => {
    if (query === 'default') return acc;
    return {
      ...acc,
      [query]: matchMedia(mediaQueries[query]).matches,
    };
  }, {});
}

const addHandlers = ({ store, window, calculateInitialState }) => {
  // get the object of media queries corresponding to the breakpoints
  const mediaQueries = MediaQuery.asObject({
    phone: 767,
    tablet: 991,
    mobile: 'screen and (max-width: 991px)',
    desktop: 'screen and (min-width: 992px)',
  });

  // the function to call when calculating the new responsive state
  const refreshResponsiveState = () => {
    store.dispatch(
      setMobileDetect(getMediaType(window.matchMedia, mediaQueries)),
    );
  };

  // for every breakpoint range
  Object.keys(mediaQueries).forEach(breakpoint => {
    // create a media query list for the breakpoint
    const mediaQueryList = window.matchMedia(mediaQueries[breakpoint]);

    /* eslint-disable no-loop-func */

    // whenever any of the media query lists status changes
    mediaQueryList.addListener(query => {
      // if a new query was matched
      if (query.matches) {
        // recaulate the state
        refreshResponsiveState();
      }
    });
  });

  // make sure we update the responsive state when the browser changes orientation
  window.addEventListener('orientationchange', refreshResponsiveState);

  // if we are supposed to calculate the initial state
  if (calculateInitialState) {
    // then do so
    refreshResponsiveState();
  }
};

export default ({ calculateInitialState = true } = {}) => {
  // return the store enhancer (an enhanced version of `createStore`)
  return createStore => (...args) => {
    // create the store
    const store = createStore(...args);
    // if there is a `window`
    if (
      typeof window !== 'undefined' &&
      typeof window.matchMedia !== 'undefined'
    ) {
      // add the handlers that only fire when the responsive state changes
      addHandlers({ store, window, calculateInitialState });
    }

    // return the store so that the call is transparent
    return store;
  };
};
