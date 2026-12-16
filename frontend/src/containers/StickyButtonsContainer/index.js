/**
 * StickyButtonsContainer
 */

import PropTypes from 'prop-types';

import React from 'react';

import { Grid } from 'components/Grid';

import withBodyOverflowObserver from 'components/withBodyOverflowObserver';
import './styles.scss';

class StickyButtonsContainer extends React.PureComponent {
  render() {
    const { children, bodyPaddingRight, maxWidth } = this.props;
    const style = { paddingRight: bodyPaddingRight };

    return (
      <div styleName="container" style={style}>
        <Grid maxWidth={maxWidth}>
          <div styleName="container_inner">{children}</div>
        </Grid>
      </div>
    );
  }
}

StickyButtonsContainer.propTypes = {
  maxWidth: PropTypes.number,
};

StickyButtonsContainer.defaultProps = {
  maxWidth: 700,
};

export default withBodyOverflowObserver(StickyButtonsContainer);
