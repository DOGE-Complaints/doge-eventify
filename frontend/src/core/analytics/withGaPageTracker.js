import { lifecycle } from 'recompose';

import { initGA, logPageView } from './analytics';

export default lifecycle({
  componentDidMount() {
    if (!window.GA_INITIALIZED) {
      initGA();
      window.GA_INITIALIZED = true;
    }
    logPageView();
  },
});
