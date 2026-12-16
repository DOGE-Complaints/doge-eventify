/**
 * MenuScroll
 */

import PropTypes from 'prop-types';

import React from 'react';
import { FormattedMessage } from 'react-intl';
import { Link as ReactScrollLink } from 'react-scroll';
import { AutoAffix } from 'react-overlays';
import cx from 'classnames';
import _ from 'lodash';

import { messageShape } from 'core/evt-prop-types';
import styles from './styles.scss';

const sectionShape = PropTypes.shape({
  name: PropTypes.string.isRequired,
  titleIntl: messageShape.isRequired,
  linkProps: PropTypes.object,
});

const propTypes = {
  container: PropTypes.object.isRequired,
  sections: PropTypes.arrayOf(sectionShape).isRequired,
  offset: PropTypes.number,
  wrapperMargin: PropTypes.string,
  extraRight: PropTypes.any,
  disabled: PropTypes.bool,
};

const defaultProps = {
  offset: -80,
  wrapperMargin: null,
  extraRight: null,
  disabled: false,
};

class AnchorMenu extends React.PureComponent {
  constructor(props) {
    super(props);

    this.state = {
      height: 56,
    };
  }

  componentDidMount() {
    this.updateMenuSize();
  }

  UNSAFE_componentWillUpdate() {
    this.updateMenuSize();
  }

  refMenu = menu => {
    this.menu = menu;
  };

  updateMenuSize() {
    const menuHeight = this.menu.offsetHeight;
    if (menuHeight > 0) {
      this.setState({
        height: menuHeight,
      });
    }
  }

  renderMenu() {
    const { sections, offset, disabled} = this.props;

    const navLinkStyleName = cx('nav-link', {
      'nav-link--enabled': !disabled,
    });

    return sections.map(section => {
      const validLinkProps = _.pick(
        section.linkProps,
        _.keys(ReactScrollLink.propTypes),
      );
      return disabled ? (
        <span styleName={navLinkStyleName}><FormattedMessage {...section.titleIntl} /></span>
      ) : (
        <ReactScrollLink
          key={section.name}
          activeClass={styles.active}
          styleName={navLinkStyleName}
          to={section.name}
          duration={500}
          offset={offset}
          smooth
          spy
          isDynamic
          {...validLinkProps}
        >
          <FormattedMessage {...section.titleIntl} />
        </ReactScrollLink>
      );
    });
  }

  render() {
    const { container, wrapperMargin, extraRight } = this.props;
    return (
      <div style={{ height: this.state.height, margin: wrapperMargin }}>
        <AutoAffix container={container} viewportOffsetTop={0}>
          <div styleName="affix-wrapper" ref={this.refMenu}>
            <div styleName="affix-section">
              <div>{this.renderMenu()}</div>
              {extraRight}
            </div>
          </div>
        </AutoAffix>
      </div>
    );
  }
}

AnchorMenu.propTypes = propTypes;
AnchorMenu.defaultProps = defaultProps;

export default AnchorMenu;
