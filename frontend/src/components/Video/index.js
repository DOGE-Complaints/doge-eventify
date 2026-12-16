/**
 * Video
 */

import React from 'react';
import ReactPlayer from 'react-player';

import './styles.scss';

const propTypes = {
  ...ReactPlayer.propTypes,
};

const defaultProps = {
  ...ReactPlayer.defaultProps,
  controls: true,
  width: '100%',
  height: '100%',
};

const YOUTUBE_URL = /^(?:https?:\/\/)?(?:www\.|m\.)?(?:youtu\.be\/|youtube\.com\/(?:embed\/|v\/|watch\?v=|watch\?.+&v=))((\w|-){11})(?:\S+)?$/;
const VIMEO_URL = /https?:\/\/(?:www\.|player\.)?vimeo.com\/(?:channels\/(?:\w+\/)?|groups\/([^/]*)\/videos\/|album\/(\d+)\/video\/|video\/|)(\d+)(?:$|\/|\?)/;
const FB_URL = /^https:\/\/www\.facebook\.com\/([^/?].+\/)?video(s|\.php)[/?].*$/;

class Video extends React.PureComponent {
  static canPlay(url) {
    return [YOUTUBE_URL, VIMEO_URL, FB_URL].some(r => r.test(url));
  }

  render() {
    return (
      <div styleName="container">
        <div styleName="player">
          <ReactPlayer {...this.props} />
        </div>
      </div>
    );
  }
}

Video.propTypes = propTypes;
Video.defaultProps = defaultProps;

export default Video;
