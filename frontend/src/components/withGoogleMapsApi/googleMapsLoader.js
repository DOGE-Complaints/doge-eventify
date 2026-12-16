import googleMapLoader from 'google-map-react/lib/utils/loaders/google_map_loader';

import EvtConfig from 'core/evt-config';

export default ({ language }) =>
  googleMapLoader({
    key: EvtConfig.google.apiKey,
    libraries: 'geometry,places',
    language,
  });
