import {
  Tab as ReactTab,
  TabList as ReactTabList,
  TabPanel as ReactTabPanel,
  Tabs as ReactTabs,
  resetIdCounter,
} from 'react-tabs';

import styles from './styles.scss';

export const Tabs = ReactTabs;
Tabs.defaultProps = {
  ...ReactTabs.defaultProps,
  className: styles.tabs,
  selectedTabClassName: styles['tab--active'],
  disabledTabClassName: styles['tab--disabled'],
};

export const TabList = ReactTabList;
TabList.defaultProps = {
  ...ReactTabList.defaultProps,
  className: styles['tab-list'],
};

export const Tab = ReactTab;
Tab.defaultProps = {
  ...ReactTab.defaultProps,
  className: styles.tab,
};

export const TabPanel = ReactTabPanel;
TabPanel.defaultProps = {
  ...ReactTabPanel.defaultProps,
  className: styles['tab-panel'],
};

export { resetIdCounter };
