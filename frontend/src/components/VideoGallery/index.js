/**
 * VideoGallery
 */

import PropTypes from 'prop-types';

import React from 'react';
import { FormattedMessage } from 'react-intl';
import blacklist from 'blacklist';
import _ from 'lodash';

import { Row, Col } from 'components/Grid';
import Collapse from 'components/Collapse';
import Video from 'components/Video';
import { actionsMessages } from 'commonMessages';
import './styles.scss';

const propTypes = {
  urls: PropTypes.arrayOf(PropTypes.string).isRequired,
  minVisibleVideos: PropTypes.number,
};

const defaultProps = {
  minVisibleVideos: 3,
};

class VideoGallery extends React.PureComponent {
  constructor(props) {
    super(props);

    this.state = {
      isCollapsed: true,
    };
  }

  toggleCollapse = () => {
    this.setState({
      isCollapsed: !this.state.isCollapsed,
    });
  };

  renderVideosRow(urls) {
    const videoProps = blacklist(this.props, 'urls', 'minVisibleVideos');
    return (
      <Row>
        {urls.map(url => (
          <Col xs={12} sm={4} key={url}>
            <div styleName="video">
              <Video {...videoProps} url={url} />
            </div>
          </Col>
        ))}
      </Row>
    );
  }

  render() {
    const { urls, minVisibleVideos } = this.props;
    const { isCollapsed } = this.state;
    const alwaysVisibleVideos = urls.slice(0, minVisibleVideos);
    const collapsibleVideos = urls.slice(minVisibleVideos);
    return (
      <div styleName="container">
        {this.renderVideosRow(alwaysVisibleVideos)}

        {!_.isEmpty(collapsibleVideos) && (
          <Collapse isOpened={!isCollapsed} unmountClosed>
            {this.renderVideosRow(collapsibleVideos)}
          </Collapse>
        )}

        {!_.isEmpty(collapsibleVideos) &&
          isCollapsed && (
            <button
              type="button"
              onClick={this.toggleCollapse}
              styleName="load-more-btn"
            >
              <FormattedMessage {...actionsMessages.loadMore} />
            </button>
          )}
      </div>
    );
  }
}

VideoGallery.propTypes = propTypes;
VideoGallery.defaultProps = defaultProps;

export default VideoGallery;
