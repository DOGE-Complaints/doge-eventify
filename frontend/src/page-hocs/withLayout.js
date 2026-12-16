import React from 'react';
import PropTypes from 'prop-types';

import Header from 'containers/HeaderContainer';
import Footer from 'containers/Footer';

function withLayout(Child) {
  return class WrappedComponent extends React.Component {
    static propTypes = {
      showHeaderViewModeToggler: PropTypes.bool,
      isEmbedded: PropTypes.bool,
    };

    static defaultProps = {
      showHeaderViewModeToggler: false,
      isEmbedded: false,
    };

    static async getInitialProps(context) {
      let props = {};
      if (typeof Child.getInitialProps === 'function') {
        props = await Child.getInitialProps(context);
      }

      const { query } = context;

      return {
        ...props,
        isEmbedded: !!query.isEmbedded,
        showHeaderViewModeToggler:
          context.pathname === '/events' || context.pathname === '/',
      };
    }

    render() {
      const { showHeaderViewModeToggler, isEmbedded, ...props } = this.props;
      const showHeaderFooter = !isEmbedded;

      return (
        <div className="eventifyapp-container">
          {showHeaderFooter && (
            <Header showViewModeToggler={showHeaderViewModeToggler} />
          )}

          <div className="eventifyapp-content">
            <Child {...props} />
          </div>

          {showHeaderFooter && <Footer />}
        </div>
      );
    }
  };
}

export default withLayout;
