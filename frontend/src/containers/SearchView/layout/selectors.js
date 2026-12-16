import { createSelector } from 'reselect';
import _ from 'lodash';

import {
  makeSelectIsPhone,
  makeSelectIsTablet,
  makeSelectIsDesktop,
} from 'core/responsive';

const someValueTrue = obj => _.some(_.values(obj));
const isPhoneSelector = makeSelectIsPhone();
const isTabletSelector = makeSelectIsTablet();
const isDesktopSelector = makeSelectIsDesktop();

export const selectSearchViewDomain = state => state.searchView;

export const makeSelectInstance = instance =>
  createSelector(selectSearchViewDomain, domain => _.get(domain, instance));

export const makeSelectInstanceLayout = instance =>
  createSelector(makeSelectInstance(instance), instance => instance.layout);

export const makeSelectInstanceLayoutHeader = instance =>
  createSelector(makeSelectInstanceLayout(instance), layout => layout.header);

export const makeSelectInstanceLayoutHeaderIsShow = instance =>
  createSelector(makeSelectInstanceLayoutHeader(instance), someValueTrue);

export const makeSelectInstanceLayoutSidebar = instance =>
  createSelector(makeSelectInstanceLayout(instance), layout => layout.sidebar);

export const makeSelectInstanceLayoutSidebarIsShow = instance =>
  createSelector(
    makeSelectInstanceLayoutSidebar(instance),
    isPhoneSelector,
    (sidebar, isPhone) => someValueTrue(sidebar) && !isPhone,
  );

export const makeSelectInstanceLayoutGridColumns = instance =>
  createSelector(
    makeSelectInstanceLayoutSidebarIsShow(instance),
    isPhoneSelector,
    isTabletSelector,
    isDesktopSelector,
    (sidebarIsShow, isPhone, isTablet, isDesktop) => {
      let columns = 1;

      if (isTablet) columns = 2;
      if (isDesktop) columns = 3;
      if (!sidebarIsShow && !isPhone) columns += 1;

      return columns;
    },
  );
