import moment from 'moment';
import _ from 'lodash';

import {
  EventAudienceEnum,
  AdultPresenceEnum,
  ReviewStatusEnum,
} from 'core/evt-enums';
import timeRangeByStartAndDuration from 'utils/timeRangeByStartAndDuration';
import getEventUrl from 'shared/getEventUrl';

const coverSizes = ['lg', 'md', 'sm'];

const urlSelector = props => {
  const { isEmbedded } = props;
  let url = getEventUrl(props);

  if (isEmbedded) {
    url = `${url}?isEmbedded=1`;
  }

  return url;
};
const linkTargetSelector = ({ openInNewTab }) =>
  openInNewTab ? '_blank' : null;

const adultPresenceMessageSelector = ({ adultPresence }) =>
  adultPresence ? AdultPresenceEnum.of(adultPresence).translate : null;

const languagesSelector = ({ extended, languages }) => {
  const showLangs = _.every([
    extended,
    _.isArray(languages),
    _.size(languages) > 0,
  ]);

  return showLangs ? languages : null;
};

const formatTitleSelector = ({ formats, formatId }) => {
  const format = _.find(formats, ['id', formatId]);
  return _.get(format, 'title', null);
};

const formattedDateSelector = ({ date, duration, startsAt }) => {
  const dateObj = moment(date, 'YYYY-MM-DD');

  if (!dateObj.isValid() || _.isNil(duration) || !_.isString(startsAt)) {
    return null;
  }

  return `${moment(date, 'YYYY-MM-DD').format(
    'dddd D MMMM YYYY',
  )} ${timeRangeByStartAndDuration(startsAt, duration)}`;
};

const coverImagesSelector = ({ cover }) => {
  const mediaHost =
    process.env.NODE_ENV === 'development' ? 'https://dev.eventifyapp.com' : '';

  return coverSizes.map(size => ({
    src: mediaHost + _.replace(cover, '{{size}}', `/card-${size}`),
    size,
  }));
};

const coverTinySrcSelector = ({ cover }) => {
  const mediaHost =
    process.env.NODE_ENV === 'development' ? 'https://dev.eventifyapp.com' : '';

  return mediaHost + _.replace(cover, '{{size}}', '/tiny');
};

const formattedAddressSelector = ({ address, postalCode }) =>
  _.filter([address, postalCode]).join(', ');

const priceSelector = ({ prices, isFreeEvent }) => {
  const pricesArr = _.map(prices);
  if (isFreeEvent || _.isEmpty(pricesArr)) {
    return null;
  }
  const notFreePrices = _.filter(pricesArr, price => price.amount !== 0);

  return _.first(_.sortBy(notFreePrices, 'amount'));
};

const tagsSelector = ({ tags }) => {
  const tagsArr = _.map(tags, (tag, id) => ({ id, ...tag }));
  return _.every([_.isArray(tagsArr), !_.isEmpty(tagsArr)]) ? tagsArr : null;
};

const exportToCalEventPropsSelector = props => {
  return _.pick(props, [
    'eventId',
    'eventInstanceId',
    'title',
    'address',
    'date',
    'startsAt',
    'duration',
    'description',
  ]);
};

const audienceIconNameSelector = ({ ageCategories }) => {
  const audience = EventAudienceEnum.fromAgeCategories(ageCategories);
  let iconName;
  if (audience === EventAudienceEnum.KIDS) {
    iconName = 'kids';
  } else if (audience === EventAudienceEnum.ADULTS) {
    iconName = 'adults';
  } else {
    iconName = 'family';
  }

  return iconName;
};

const organiserTitleSelector = ({ organiser }) =>
  _.get(organiser, 'title', null);

const organiserIsApprovedSelector = ({ organiser }) => {
  const status = _.get(organiser, 'status') || 'NULL';

  return ReviewStatusEnum.of(status) === ReviewStatusEnum.APPROVED;
};

export default ownProps => ({
  ...ownProps,
  url: urlSelector(ownProps),
  linkTarget: linkTargetSelector(ownProps),
  coverImages: coverImagesSelector(ownProps),
  coverTinySrc: coverTinySrcSelector(ownProps),
  formatTitle: formatTitleSelector(ownProps),
  date: formattedDateSelector(ownProps),
  address: formattedAddressSelector(ownProps),
  adultPresenceMessage: adultPresenceMessageSelector(ownProps),
  languages: languagesSelector(ownProps),
  price: priceSelector(ownProps),
  tags: tagsSelector(ownProps),
  exportToCalEventProps: exportToCalEventPropsSelector(ownProps),
  audienceIconName: audienceIconNameSelector(ownProps),
  organiserTitle: organiserTitleSelector(ownProps),
  organiserIsApproved: organiserIsApprovedSelector(ownProps),
});
