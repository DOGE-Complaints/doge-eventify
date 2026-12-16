import React from 'react';
import PropTypes from 'prop-types';
import { connect } from 'react-redux';
import { createStructuredSelector } from 'reselect';
import _ from 'lodash';

import ComponentLoading from 'core/components/ComponentLoading';
import {
  makeSelectFormats,
  makeSelectFormatsTree,
} from 'services/api/selectors';
import { loadFormats, loadFormatsTree } from 'services/api/actions';

export default function withFormats(WrappedComponent) {
  class WithFormats extends React.PureComponent {
    constructor(props) {
      super(props);

      const isLoading = _.isEmpty(props.formats) || _.isEmpty(props.formats);

      this.state = {
        isLoading,
      };
    }

    componentDidMount() {
      const { formats, formatsTree, loadFormats, loadFormatsTree } = this.props;
      let promises = [];
      if (_.isEmpty(formats)) promises.push(loadFormats());
      if (_.isEmpty(formatsTree)) promises.push(loadFormatsTree());

      if (promises.length) {
        Promise.all(promises).then(() => {
          this.setState({
            isLoading: false,
          });
        });
      }
    }

    render() {
      const { formats, formatsTree, ...restProps } = this.props;
      const { isLoading } = this.state;
      const props = {
        ...restProps,
        formats,
        formatsTree,
      };
      return isLoading ? <ComponentLoading /> : <WrappedComponent {...props} />;
    }
  }

  const wrappedComponentName =
    WrappedComponent.displayName || WrappedComponent.name || 'Component';

  WithFormats.displayName = `withFormats(${wrappedComponentName})`;

  WithFormats.propTypes = {
    loadFormats: PropTypes.func.isRequired,
    loadFormatsTree: PropTypes.func.isRequired,

    formats: PropTypes.arrayOf(PropTypes.object),
    formatsTree: PropTypes.arrayOf(PropTypes.object),
  };
  WithFormats.defaultProps = {
    formats: [],
    formatsTree: [],
  };

  const mapStateToProps = createStructuredSelector({
    formats: makeSelectFormats(),
    formatsTree: makeSelectFormatsTree(),
  });

  function mapDispatchToProps(dispatch) {
    return {
      loadFormats: () => dispatch(loadFormats()),
      loadFormatsTree: () => dispatch(loadFormatsTree()),
    };
  }

  return connect(mapStateToProps, mapDispatchToProps)(WithFormats);
}
