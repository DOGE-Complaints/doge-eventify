/**
 * MobileFilterSelectedTags
 */

import React from 'react';
import PropTypes from 'prop-types';
import { getFormValues } from 'redux-form';
import { connect } from 'react-redux';
import { createSelector, createStructuredSelector } from 'reselect';
import _ from 'lodash';

import { makeSelectTags } from 'services/api/selectors';
import Translate from 'containers/Translate';
import '../styles.scss';

const propTypes = {
  tags: PropTypes.arrayOf(PropTypes.object),
};
const defaultProps = {
  tags: [],
};

function MobileFilterSelectedTags({ tags }) {
  if (_.isEmpty(tags)) return null;

  return (
    <div>
      {_.map(tags, ({ id, title }) => (
        <span key={id}>
          #<Translate value={title} />{' '}
        </span>
      ))}
    </div>
  );
}

MobileFilterSelectedTags.propTypes = propTypes;
MobileFilterSelectedTags.defaultProps = defaultProps;

const filterFormValuesSelector = getFormValues('filter');
const selectedTagsSelector = createSelector(
  makeSelectTags(),
  filterFormValuesSelector,
  (tags, formValues) => {
    const tagsId = _.get(formValues, 'tags', []);
    if (_.isEmpty(tagsId)) return [];

    return _.values(_.pick(tags, tagsId));
  },
);

export default connect(
  createStructuredSelector({
    tags: selectedTagsSelector,
  }),
)(MobileFilterSelectedTags);
