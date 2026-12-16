/**
 * MobileFilterCheckboxButtonList
 */

import React from 'react';
import PropTypes from 'prop-types';
import _ from 'lodash';

import MobileHorizontalList from 'components/MobileHorizontalList';
import CheckboxButton from './CheckboxButton';
import styles from '../styles.scss';

const propTypes = {
  items: PropTypes.arrayOf(PropTypes.object).isRequired,
  input: PropTypes.object.isRequired,
};
const defaultProps = {};

class MobileFilterCheckboxButtonList extends React.PureComponent {
  handleChange = e => {
    const { input } = this.props;
    const targetValue = e.target.value;

    if (e.target.checked) {
      input.onChange(_.filter([...input.value, targetValue]));
    } else {
      input.onChange(_.without(input.value, targetValue));
    }
  };

  renderItem = props => {
    const { input: { value = [] } } = this.props;

    return (
      <CheckboxButton
        {...props}
        key={props.name}
        onChange={this.handleChange}
        checked={_.includes(value, props.value)}
      />
    );
  };

  render() {
    const { items, input } = this.props;
    return (
      <MobileHorizontalList
        checked={input.value}
        items={items}
        renderItem={this.renderItem}
        itemClassName={styles['checkbox-button-list__item']}
        wrapperClassName={styles['checkbox-button-list']}
      />
    );
  }
}

MobileFilterCheckboxButtonList.propTypes = propTypes;
MobileFilterCheckboxButtonList.defaultProps = defaultProps;

export default MobileFilterCheckboxButtonList;
