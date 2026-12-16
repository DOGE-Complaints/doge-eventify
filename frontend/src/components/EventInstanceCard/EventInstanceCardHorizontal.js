/**
 * EventInstanceCardHorizontal
 */

import React from 'react';
import _ from 'lodash';

import propTypes, { defaultProps } from './propTypes';
import {
  Container,
  Cover,
  Title,
  Format,
  Price,
  AudienceIcon,
  AgeCategories,
  Tags,
  Languages,
} from './elements';
import {
  coverTinySrcSelector,
  coverSrcsetSelector,
  ageCategoriesSelector,
  dateTimeSelector,
  minPriceSelector,
  tagsSelector,
} from './selectors';
import './horizontal.scss';

const audienceStylesMap = {
  kids: { fontSize: 20 },
  adults: { fontSize: 16 },
  family: { fontSize: 20 },
};

function EventInstanceCardHorizontal(props) {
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
  const ageCategories = ageCategoriesSelector(instance);
  const formatId = _.get(instance, 'formatId');
  const price = minPriceSelector(instance);
  const dateTime = dateTimeSelector(instance);
  const address = _.get(instance, 'address');
  const tags = tagsSelector(instance);
  const languages = _.get(instance, 'languages');

  return (
    <Container {...containerProps} className={className} styleName="container">
      <div styleName="cover-wrap">
        <Cover
          srcset={coverSrcset}
          tinySrc={coverTinySrc}
          maintainAspectRatio={false}
          styleName="cover"
        />
      </div>

      <div styleName="description">
        <div styleName="description__left">
          <div styleName="title-wrap">
            <Title title={title} />
          </div>

          <div styleName="audience-and-format">
            <span styleName="audience-icon-wrap">
              <AudienceIcon
                ageCategories={ageCategories}
                stylesMap={audienceStylesMap}
              />
            </span>

            <div styleName="format-wrap">
              <Format format={formatId} />
            </div>
          </div>

          <div styleName="when">{dateTime}</div>

          <div styleName="where">{address}</div>
        </div>

        <div styleName="description__right">
          <div styleName="price-wrap">
            <Price price={price} />
          </div>

          <div styleName="age-categories-wrap">
            <AgeCategories ageCategories={ageCategories} />
          </div>

          {_.isArray(tags) && <Tags tags={tags} truncate />}

          {_.isArray(languages) && <Languages languages={languages} />}
        </div>
      </div>
    </Container>
  );
}

EventInstanceCardHorizontal.propTypes = propTypes;
EventInstanceCardHorizontal.defaultProps = defaultProps;

export default EventInstanceCardHorizontal;
