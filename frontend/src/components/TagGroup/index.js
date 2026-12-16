/**
 * TagGroup
 */

import PropTypes from 'prop-types';

import React from 'react';
import shortId from 'shortid';

import Tag from 'components/Tag';
import './styles.scss';

class TagGroup extends React.Component {
  render() {
    return (
      <div styleName="tag-group">
        {this.props.tags.map(tag => (
          <Tag
            {...tag}
            key={shortId.generate()}
            onRemove={this.props.onRemove}
            styleName="tag"
          />
        ))}
      </div>
    );
  }
}

TagGroup.propTypes = {
  tags: PropTypes.arrayOf(
    PropTypes.shape({
      value: PropTypes.object.isRequired,
      children: PropTypes.node,
    }),
  ).isRequired,
  onRemove: PropTypes.func.isRequired,
};

TagGroup.defaultProps = {};

export default TagGroup;
