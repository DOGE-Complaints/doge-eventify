import {
  reducer as responsiveReducer,
  mobileParser,
  setMobileDetect,
  XsScreen,
  PhoneScreen,
  XsScreenHidden,
  PhoneScreenHidden,
  SmScreen,
  SmScreenHidden,
  TabletScreen,
  TabletScreenHidden,
  MobileScreen,
  MdScreen,
  MdScreenHidden,
  DesktopScreen,
  DesktopScreenHidden,
  LgScreen,
  LgScreenHidden,
} from 'react-responsive-redux';

import createResponsiveStoreEnhancer from './createStoreEnhancer';

import {
  selectResponsiveDomain,
  makeSelectIsMobile,
  makeSelectIsPhone,
  makeSelectIsTablet,
  makeSelectIsDesktop,
} from './selectors';

import withViewport from './withViewport';
import MediaQuery from './MediaQuery';

export {
  createResponsiveStoreEnhancer,
  responsiveReducer,
  selectResponsiveDomain,
  makeSelectIsMobile,
  makeSelectIsPhone,
  makeSelectIsTablet,
  makeSelectIsDesktop,
  withViewport,
  mobileParser,
  setMobileDetect,
  MediaQuery,
  XsScreen,
  PhoneScreen,
  XsScreenHidden,
  PhoneScreenHidden,
  SmScreen,
  SmScreenHidden,
  TabletScreen,
  TabletScreenHidden,
  MobileScreen,
  MdScreen,
  MdScreenHidden,
  DesktopScreen,
  DesktopScreenHidden,
  LgScreen,
  LgScreenHidden,
};
