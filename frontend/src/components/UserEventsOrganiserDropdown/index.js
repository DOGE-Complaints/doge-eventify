/**
 * UserEventsOrganiserDropdown
 */

import PropTypes from 'prop-types';

import React from 'react';
import { Button, Wrapper, Menu, MenuItem } from 'react-aria-menubutton';
import _ from 'lodash';
import cx from 'classnames';

import Translate from 'containers/Translate';
import Icon from 'components/Icon';
import Collapse from 'components/Collapse';
import styles from './styles.scss';

const propTypes = {
  organisers: PropTypes.arrayOf(PropTypes.object).isRequired,
  activeId: PropTypes.number.isRequired,
  onChange: PropTypes.func.isRequired,
};

const defaultProps = {};

class UserEventsOrganiserDropdown extends React.PureComponent {
  constructor(props) {
    super(props);

    this.state = {
      showDropdown: false,
    };
  }

  handleMenuToggle = ({ isOpen }) => {
    if (_.size(this.props.organisers) > 1) {
      this.setState({
        showDropdown: isOpen,
      });
    }
  };

  renderList = ({ isOpen }) => {
    const { organisers, activeId } = this.props;
    const organisersWithoutActive = organisers.filter(o => o.id !== activeId);
    const styleName = cx('dropdown', {
      'dropdown--open': isOpen,
    });
    return (
      <div styleName={styleName}>
        <Collapse isOpened={isOpen}>
          <div styleName="dropdown__list">
            {organisersWithoutActive.map(org => (
              <MenuItem
                styleName="dropdown__list__item"
                key={org.id}
                value={org.id}
              >
                {org.title ? (
                  <Translate value={org.title} />
                ) : (
                  `Unnamed organiser ${org.id}`
                )}
              </MenuItem>
            ))}
          </div>
        </Collapse>
      </div>
    );
  };

  render() {
    const { organisers, activeId, onChange } = this.props;
    const { showDropdown } = this.state;
    const moreThanOneOrganiser = _.size(organisers) > 1;
    const activeOrganiser = _.find(organisers, ['id', activeId]);
    const wrapperStyleName = cx('wrapper', {
      'wrapper--dropdown-open': showDropdown,
    });
    const ButtonComponent = moreThanOneOrganiser ? Button : 'div';
    return activeOrganiser ? (
      <Wrapper
        styleName={wrapperStyleName}
        onSelection={onChange}
        onMenuToggle={this.handleMenuToggle}
      >
        <ButtonComponent styleName="toggler">
          {activeOrganiser.title ? (
            <Translate value={activeOrganiser.title} />
          ) : (
            `Unnamed organiser ${activeOrganiser.id}`
          )}
          {moreThanOneOrganiser && (
            <Icon
              name="arrow-down"
              color="green"
              fontSize="14px"
              containerClassName={styles.toggler__arrow}
            />
          )}
        </ButtonComponent>

        {moreThanOneOrganiser && <Menu>{this.renderList}</Menu>}
      </Wrapper>
    ) : null;
  }
}

UserEventsOrganiserDropdown.propTypes = propTypes;
UserEventsOrganiserDropdown.defaultProps = defaultProps;

export default UserEventsOrganiserDropdown;
