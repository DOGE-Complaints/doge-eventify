import React from 'react';
import { FormattedMessage, FormattedHTMLMessage } from 'react-intl';
import dynamic from 'next/dynamic';

import { createEvent as messages } from '../messages';
import '../styles.scss';

const FeaturePicLoader = () => (
  <svg width="136px" viewBox="0 0 136 136" version="1.1">
    <circle fill="#F4F5F9" cx="68" cy="68" r="68" />
  </svg>
);

const FeaturePic1 = dynamic(
  import('-!svg-react-loader?name=EventFeaturePic1!./img/EventFeaturePic1.react.svg'),
  {
    loading: FeaturePicLoader,
  },
);
const FeaturePic2 = dynamic(
  import('-!svg-react-loader?name=EventFeaturePic2!./img/EventFeaturePic2.react.svg'),
  {
    loading: FeaturePicLoader,
  },
);
const FeaturePic3 = dynamic(
  import('-!svg-react-loader?name=EventFeaturePic3!./img/EventFeaturePic3.react.svg'),
  {
    loading: FeaturePicLoader,
  },
);
const FeaturePic4 = dynamic(
  import('-!svg-react-loader?name=WventFeaturePic4!./img/EventFeaturePic4.react.svg'),
  {
    loading: FeaturePicLoader,
  },
);

const features = [
  {
    name: 'search',
    msg: messages.featureSearch,
    pic: FeaturePic4,
  },
  {
    name: 'calendar',
    msg: messages.featureCalendar,
    pic: FeaturePic2,
  },
  {
    name: 'setupEvents',
    msg: messages.featureSetupEvents,
    pic: FeaturePic1,
  },
  {
    name: 'eventPage',
    msg: messages.featureEventPage,
    pic: FeaturePic3,
  },
];

export default function CreateEventDescription() {
  return (
    <div styleName="description">
      <div styleName="features-caption">
        <FormattedHTMLMessage {...messages.caption} />
      </div>

      <div styleName="features">
        {features.map(({ name, msg, pic: Pic }) => (
          <div
            key={name}
            styleName="features__item features-create-event__item"
          >
            <Pic styleName="features__item__pic" />

            <div styleName="features__item__title">
              <FormattedMessage {...msg} />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
