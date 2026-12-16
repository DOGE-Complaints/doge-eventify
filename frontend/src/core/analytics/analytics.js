import ReactGA from 'react-ga';
import EvtConfig from 'core/evt-config';

export const initGA = trackingId => {
  ReactGA.initialize(trackingId || EvtConfig.google.trackingId);
};

export const logPageView = () => {
  const page = window.location.pathname;

  ReactGA.set({ page });
  ReactGA.pageview(page);
};

export const logEvent = (category = '', action = '') => {
  if (category && action) {
    ReactGA.event({ category, action });
  }
};

export const logException = (description = '', fatal = false) => {
  if (description) {
    ReactGA.exception({ description, fatal });
  }
};
