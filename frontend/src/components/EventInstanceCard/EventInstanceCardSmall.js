/**
 * EventInstanceCardSmall
 */

import React from 'react';
import _ from 'lodash';
import moment from 'moment';

import propTypes, { defaultProps } from './propTypes';
import { Container, Cover, Title, Format, Price } from './elements';
import {
  coverTinySrcSelector,
  coverSrcsetSelector,
  minPriceSelector,
  dateSelector,
  startsAtSelector,
  endsAtSelector,
} from './selectors';
import './small.scss';

const getDatetime = (date, startsAt, endsAt) => {
  const parsedDate = moment(date, 'YYYY-MM-DD');
  const formattedDate = parsedDate.isValid() ? parsedDate.format('D MMMM') : '';
  return `${formattedDate} ${startsAt} - ${endsAt}`;
};

function EventInstanceCardSmall(props) {
  const {
    instance,
    className,
    style,
    withoutLink,
    openInNewTab,
    isEmbedded,
  } = props;
  const containerProps = {
    instance,
    style,
    withoutLink,
    openInNewTab,
    isEmbedded,
  };
  const coverTinySrc = coverTinySrcSelector(instance);
  const coverSrcset = coverSrcsetSelector(instance);
  const title = _.get(instance, 'title');
  const formatId = _.get(instance, 'formatId');
  const price = minPriceSelector(instance);
  const date = dateSelector(instance);
  const startsAt = startsAtSelector(instance);
  const endsAt = endsAtSelector(instance);
  const dateTime = getDatetime(date, startsAt, endsAt);

  return (
    <Container {...containerProps} className={className} styleName="container">
      <Cover srcset={coverSrcset} tinySrc={coverTinySrc} aspectRatio="21-10" />
      <div styleName="description">
        <Title title={title} />
        <div styleName="format-and-datetime">
          <Format format={formatId} />
          <span> · </span>
          <span styleName="datetime">{dateTime}</span>
        </div>
        <Price price={price} />
      </div>
    </Container>
  );
}

EventInstanceCardSmall.propTypes = propTypes;
EventInstanceCardSmall.defaultProps = defaultProps;

export default EventInstanceCardSmall;
