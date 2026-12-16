/* eslint-disable react/prop-types */
import React from 'react';
import { ThemeProvider } from 'styled-components';

import EvtConfig from 'core/evt-config';
import { NotificationsProvider } from 'core/notifications';
import withGaPageTracker from 'core/analytics';
import { DesktopScreen } from 'core/responsive';
import { AuthModal } from 'containers/AuthUI';
import { UIFlagStorageProvider } from 'containers/UIFlags';
import { UserLanguagesSelectModal } from 'containers/UserLanguagesSelectContainer';
import ModalProvider from 'containers/ModalProvider';
import MobileSidebar from 'containers/MobileSidebar';
import UnsupportedBrowser from 'components/UnsupportedBrowser';
import { resetIdCounter } from 'components/Tabs';

const withPageContainer = Child => {
  // Page component
  let Page = Child;

  // Inject analytics if production
  if (process.env.NODE_ENV === 'production') {
    Page = withGaPageTracker(Child);
  }

  return class PageContainer extends React.Component {
    static async getInitialProps(context) {
      const { req, isServer } = context;

      if (isServer) {
        resetIdCounter();
      }

      let userAgentHeader;
      if (isServer && req) {
        const { headers } = req;
        userAgentHeader = headers['user-agent'] || headers['User-Agent'];
      }

      let props = {};
      if (typeof Child.getInitialProps === 'function') {
        props = await Child.getInitialProps(context);
      }

      return {
        ...props,
        userAgentHeader,
      };
    }

    render() {
      const { userAgentHeader, ...props } = this.props;

      return (
        <ThemeProvider theme={EvtConfig.theme}>
          <React.Fragment>
            <UIFlagStorageProvider />

            <AuthModal />
            <Page {...props} />

            <DesktopScreen>
              <UserLanguagesSelectModal />
            </DesktopScreen>

            <MobileSidebar />

            <NotificationsProvider />
            <ModalProvider />

            <UnsupportedBrowser userAgentHeader={userAgentHeader} />
          </React.Fragment>
        </ThemeProvider>
      );
    }
  };
};

export default withPageContainer;
