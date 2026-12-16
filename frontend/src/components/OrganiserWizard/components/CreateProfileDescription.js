import React from 'react';
import { FormattedMessage, FormattedHTMLMessage } from 'react-intl';
import dynamic from 'next/dynamic';

import { createProfile as messages } from '../messages';
import '../styles.scss';

const FeaturePicLoader = props => (
  <svg {...props} width="136px" viewBox="0 0 136 136" version="1.1">
    <circle fill="#F4F5F9" cx="68" cy="68" r="68" />
  </svg>
);

const FeaturePic1 = dynamic(
  import('-!svg-react-loader?name=ProfileFeaturePic1!./img/ProfileFeaturePic1.react.svg'),
  {
    loading: FeaturePicLoader,
  },
);
const FeaturePic2 = dynamic(
  import('-!svg-react-loader?name=ProfileFeaturePic2!./img/ProfileFeaturePic2.react.svg'),
  {
    loading: FeaturePicLoader,
  },
);
const FeaturePic3 = dynamic(
  import('-!svg-react-loader?name=ProfileFeaturePic3!./img/ProfileFeaturePic3.react.svg'),
  {
    loading: FeaturePicLoader,
  },
);

const features = [
  {
    name: 'general',
    msg: messages.featureGeneralInfo,
    pic: FeaturePic1,
  },
  {
    name: 'gallery',
    msg: messages.featureGallery,
    pic: FeaturePic2,
  },
  {
    name: 'calendar',
    msg: messages.featureCalendar,
    pic: FeaturePic3,
  },
];

export default function CreateProfileDescription() {
  return (
    <div styleName="description">
      <div styleName="features-caption">
        <FormattedHTMLMessage {...messages.caption} />
      </div>

      <div styleName="features">
        {features.map(({ name, msg, pic: Pic }) => (
          <div key={name} styleName="features__item">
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
