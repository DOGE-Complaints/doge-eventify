import React from 'react';
import PropTypes from 'prop-types';
import { injectIntl, intlShape } from 'react-intl';
import { Field } from 'redux-form';
import cx from 'classnames';
import _ from 'lodash';

import Icon from 'components/Icon';

import styles from './search.scss';

const propTypes = {
  intl: intlShape.isRequired,
  name: PropTypes.string.isRequired,

  onUpdate: PropTypes.func,
  placeholderIntl: PropTypes.object,
  onBlur: PropTypes.func,
};

const defaultProps = {
  placeholderIntl: {},
  onUpdate: null,
  onBlur: null,
};

class Search extends React.PureComponent {
  renderInput({ input, placeholder }) {
    const { value } = input || '';
    const clearValue = () => {
      input.onChange(null);
    };
    const iconsContainerStyleNames = cx('search_icons', {
      'search_icons--show-cross': value && value.length,
    });
    return (
      <div styleName="search">
        <input
          {...input}
          value={value}
          type="text"
          styleName="search_input"
          placeholder={placeholder}
        />
        <div styleName={iconsContainerStyleNames}>
          <Icon
            name="search"
            color="green"
            fontSize="20px"
            containerClassName={styles.search_icon}
            onClick={input.onChange}
            tabIndex="-1"
            button
          />
          <Icon
            name="cross"
            color="green"
            fontSize="18px"
            containerClassName={styles.search_icon}
            onClick={clearValue}
            tabIndex="-1"
            button
          />
        </div>
      </div>
    );
  }

  render() {
    return (
      <div styleName="search-column">
        <Field
          name={this.props.name}
          placeholder={this.props.intl.formatMessage(
            this.props.placeholderIntl,
          )}
          component={this.renderInput}
          onBlur={this.props.onBlur}
        />
      </div>
    );
  }
}

Search.propTypes = propTypes;
Search.defaultProps = defaultProps;

export default injectIntl(Search);
