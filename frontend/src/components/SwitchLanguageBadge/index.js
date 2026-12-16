/**
 * SwitchLanguageBadge
 */

import PropTypes from 'prop-types';

import React from 'react';
import cx from 'classnames';
import { isArray, isString, every } from 'lodash';

import Popover from 'components/Popover';
import langs from 'constants/langs';
import './styles.scss';

const propTypes = {
  availableLangs: PropTypes.arrayOf(PropTypes.string),
  activeLang: PropTypes.string,
  onChange: PropTypes.func.isRequired,
};

const defaultProps = {
  availableLangs: [],
  activeLang: null,
};

class SwitchLanguageBadge extends React.PureComponent {
  getPopoverOptions() {
    const { availableLangs, activeLang } = this.props;
    const codes = availableLangs.filter(lang => lang !== activeLang);
    return langs.filterBy('code', codes);
  }

  handleChange = e => {
    this.props.onChange(e.target.value);
    this.popover.hide();
  };

  renderPopoverOverlay = () => {
    const options = this.getPopoverOptions();
    return (
      <ul>
        {options.map(lang => (
          <li key={lang.code}>
            <button type="button" value={lang.code} onClick={this.handleChange}>
              {lang.name}
            </button>
          </li>
        ))}
      </ul>
    );
  };

  renderPopover() {
    return (
      <Popover
        {...this.props}
        align="right"
        noPaddings
        overlay={this.renderPopoverOverlay}
        ref={popover => {
          this.popover = popover;
        }}
      >
        {this.renderBadge()}
      </Popover>
    );
  }

  renderBadge() {
    const { availableLangs, activeLang } = this.props;
    const styleName = cx('active-lang', {
      'active-lang--active': availableLangs.length > 1,
    });
    return <div styleName={styleName}>{activeLang}</div>;
  }

  render() {
    const { availableLangs, activeLang } = this.props;
    const propsValid = every(
      [
        isArray(availableLangs),
        availableLangs.length > 0,
        isString(activeLang),
        activeLang.length > 0,
      ],
      Boolean,
    );

    let result = null;
    if (propsValid) {
      result =
        availableLangs.length > 1 ? this.renderPopover() : this.renderBadge();
    }
    return result;
  }
}

SwitchLanguageBadge.propTypes = propTypes;
SwitchLanguageBadge.defaultProps = defaultProps;

export default SwitchLanguageBadge;
