import React from 'react';
import PropTypes from 'prop-types';

import Icon from 'components/Icon';
import FilterToolBarButtons from './FilterToolBarButtons';

import './styles.scss';

const propTypes = {
  children: function childrenTest(props, propName, componentName) {
    React.Children.map(props[propName], child => {
      if (!/^(\w+\()?FilterToolBar[^/)]/.test(child)) {
        return new Error(
          `Invalid prop ${propName} supplied to ${
            componentName
          }. Validation failed.`,
        );
      }
      return true;
    });
  },
  onRequestUpdate: PropTypes.func,
  showToolbarButtons: PropTypes.bool,
  onButtonClick: PropTypes.func,
  withRefresh: PropTypes.bool,
};

const defaultProps = {
  children: null,
  onRequestUpdate: null,
  showToolbarButtons: false,
  onButtonClick: null,
  withRefresh: true,
};

class FilterToolBar extends React.Component {
  render() {
    const {
      showToolbarButtons,
      onRequestUpdate,
      onButtonClick,
      withRefresh,
      ...restProps
    } = this.props;

    return (
      <div styleName="container">
        <div styleName="header">
          <div styleName="row">
            {React.Children.map(this.props.children, child =>
              React.cloneElement(child, { onUpdate: onRequestUpdate }),
            )}
          </div>
        </div>
        {withRefresh && (
          <Icon
            name="sync-alt"
            source="fa"
            color="green"
            styleName="refresh-icon"
            fontSize="22px"
            onClick={onRequestUpdate}
            button
          />
        )}
        {showToolbarButtons && (
          <FilterToolBarButtons onButtonClick={onButtonClick} {...restProps} />
        )}
      </div>
    );
  }
}

FilterToolBar.propTypes = propTypes;
FilterToolBar.defaultProps = defaultProps;

export default FilterToolBar;
