/**
 * ChooseLangBalloon
 */

import PropTypes from 'prop-types';

import React from 'react';
import { FormattedMessage } from 'react-intl';
import cx from 'classnames';
import _ from 'lodash';

import Button from 'components/Button';
import langIcon from './lang.svg';
import messages from './messages';

import './styles.scss';

const propTypes = {
  onClick: PropTypes.func,
  style: PropTypes.object,
  show: PropTypes.bool,
};

const defaultProps = {
  onClick: null,
  style: null,
  show: false,
};

class ChooseLangBalloon extends React.PureComponent {
  render() {
    const { style, onClick, show, target } = this.props;
    const styleName = cx('balloon', {
      'balloon--show': show,
    });
    const finalStyle = _.merge({}, style, {
      marginLeft: _.get(target, 'offsetWidth', 66) / 2 + 22,
    });

    return (
      <div style={finalStyle} styleName={styleName}>
        <div styleName="balloon__inner">
          <div styleName="balloon__icon">
            <img src={langIcon} alt="" />
          </div>

          <div styleName="balloon__desc">
            <FormattedMessage {...messages.langBalloonDesc} />
          </div>
          <Button
            type="success"
            onClick={onClick}
            styleName="balloon__button"
            wide
          >
            <FormattedMessage {...messages.selectLanguages} />
          </Button>
        </div>
        <div styleName="balloon__arrow-wrap">
          <div styleName="balloon__arrow" />
        </div>
      </div>
    );
  }
}

ChooseLangBalloon.propTypes = propTypes;
ChooseLangBalloon.defaultProps = defaultProps;

export default ChooseLangBalloon;
