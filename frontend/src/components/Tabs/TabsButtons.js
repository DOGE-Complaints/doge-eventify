import React from 'react';
import PropTypes from 'prop-types';
import cx from 'classnames';
import shortId from 'shortid';

import { Tab, TabList, TabPanel, Tabs } from './Tabs';
import styles from './styles.scss';

const propTypes = {
  tabsList: PropTypes.array.isRequired,
  panelsList: PropTypes.array.isRequired,

  disabled: PropTypes.bool,
  tabsProps: PropTypes.object,
};

const defaultProps = {
  disabled: false,
  tabsProps: {},
};

class TabsButtons extends React.PureComponent {
  constructor(props) {
    super(props);

    this.tabsIds = props.tabsList.map(shortId.generate);
  }

  render() {
    const { tabsProps, tabsList, panelsList, disabled } = this.props;
    const listStyleName = cx('tab-buttons-list', {
      'tab-buttons-list--disabled': disabled,
    });

    return (
      <Tabs
        {...tabsProps}
        styleName="tabs"
        selectedTabClassName={styles['tab-button--active']}
        disabledTabClassName={styles['tab-button--disabled']}
      >
        <TabList styleName={listStyleName}>
          {tabsList.map((tab, tabIndex) => (
            <Tab
              key={this.tabsIds[tabIndex]}
              styleName="tab-button"
              disabled={disabled}
            >
              {tab}
            </Tab>
          ))}
        </TabList>

        {panelsList.map((content, panelIndex) => (
          <TabPanel key={this.tabsIds[panelIndex]} styleName="tab-panel">
            {content}
          </TabPanel>
        ))}
      </Tabs>
    );
  }
}

TabsButtons.propTypes = propTypes;
TabsButtons.defaultProps = defaultProps;

export default TabsButtons;
