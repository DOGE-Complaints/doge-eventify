/**
 *
 * EventsViewMobileInputSearch
 *
 */

import React from 'react';
import PropTypes from 'prop-types';
import { injectIntl, intlShape } from 'react-intl';
import onClickOutside from 'react-onclickoutside';
import { compose } from 'recompose';
import cx from 'classnames';

import { phrases } from 'commonMessages';
import { messageShape } from 'core/evt-prop-types';
import Link from 'containers/Link';
import Icon from 'components/Icon';
import styles from './styles.scss';

const propTypes = {
  intl: intlShape.isRequired,
  onChange: PropTypes.func.isRequired,
  name: PropTypes.string.isRequired,

  value: PropTypes.string,
  onFocus: PropTypes.func,
  onBlur: PropTypes.func,
  onKeyUp: PropTypes.func,
  onKeyDown: PropTypes.func,
  placeholderIntl: messageShape,
  className: PropTypes.string,
  style: PropTypes.object,
  mobileFilterUrl: PropTypes.string,
};
const defaultProps = {
  value: '',
  onFocus: null,
  onBlur: null,
  onKeyUp: null,
  onKeyDown: null,
  placeholderIntl: phrases.allEvents,
  className: null,
  style: null,
  mobileFilterUrl: '/m-filter',
};

class EventsViewMobileInputSearch extends React.PureComponent {
  handleChange = e => {
    this.props.onChange(e.target.value);
  };

  handleClear = e => {
    e.preventDefault();

    this.props.onChange('');
  };

  handleClickOutside = () => {
    if (this.inputNode && this.inputNode === document.activeElement) {
      this.inputNode.blur();
    }
  };

  storeInputRef = inputNode => (this.inputNode = inputNode);

  renderFilterButton() {
    const { mobileFilterUrl } = this.props;
    return (
      <Link styleName="filter-button" to={mobileFilterUrl}>
        <svg
          width="24px"
          height="24px"
          viewBox="0 0 24 24"
          version="1.1"
          xmlns="http://www.w3.org/2000/svg"
        >
          <g stroke="none" strokeWidth="1" fill="none" fillRule="evenodd">
            <rect fill="#029895" x="3" y="0" width="2" height="24" rx="1" />
            <rect fill="#029895" x="11" y="0" width="2" height="24" rx="1" />
            <rect fill="#029895" x="19" y="0" width="2" height="24" rx="1" />
            <g>
              <circle fill="#FFFFFF" cx="4" cy="8" r="4" />
              <circle
                stroke="#029895"
                strokeWidth="1.6"
                cx="4"
                cy="8"
                r="3.2"
              />
            </g>
            <g>
              <circle fill="#FFFFFF" cx="12" cy="16" r="4" />
              <circle
                stroke="#029895"
                strokeWidth="1.6"
                cx="12"
                cy="16"
                r="3.2"
              />
            </g>
            <g>
              <circle fill="#FFFFFF" cx="20" cy="7" r="4" />
              <circle
                stroke="#029895"
                strokeWidth="1.6"
                cx="20"
                cy="7"
                r="3.2"
              />
            </g>
          </g>
        </svg>
      </Link>
    );
  }

  renderInput() {
    const {
      name,
      value,
      onFocus,
      onBlur,
      onKeyUp,
      onKeyDown,
      placeholderIntl,
      intl: { formatMessage },
    } = this.props;

    const inputProps = {
      name,
      value,
      onChange: this.handleChange,
      onFocus,
      onBlur,
      onKeyUp,
      onKeyDown,
      placeholder: formatMessage(placeholderIntl),
      ref: this.storeInputRef,
    };

    return <input {...inputProps} type="text" styleName="input" />;
  }

  renderSearchAndClearButton() {
    const { value } = this.props;
    const iconsContainerStyleNames = cx('search-clear-controls', {
      'search-clear-controls--show-cross': value && value.length,
    });

    return (
      <div styleName={iconsContainerStyleNames}>
        <Icon
          name="search"
          color="green"
          fontSize="24px"
          containerClassName={styles['search-clear-controls__icon']}
        />
        <Icon
          name="cross"
          color="green"
          fontSize="20px"
          containerClassName={styles['search-clear-controls__icon']}
          onClick={this.handleClear}
          tabIndex="-1"
          button
        />
      </div>
    );
  }

  render() {
    const { style, className } = this.props;

    return (
      <div styleName="container" className={className} style={style}>
        {this.renderSearchAndClearButton()}
        {this.renderInput()}
        {this.renderFilterButton()}
      </div>
    );
  }
}

EventsViewMobileInputSearch.propTypes = propTypes;
EventsViewMobileInputSearch.defaultProps = defaultProps;

export default compose(injectIntl, onClickOutside)(EventsViewMobileInputSearch);
