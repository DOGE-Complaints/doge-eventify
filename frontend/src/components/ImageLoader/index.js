import React from 'react';
import PropTypes from 'prop-types';

const Status = {
  PENDING: 'pending',
  LOADING: 'loading',
  LOADED: 'loaded',
  FAILED: 'failed',
};

const propTypes = {
  src: PropTypes.string.isRequired,
  children: PropTypes.arrayOf(PropTypes.node).isRequired,

  srcSet: PropTypes.string,
  onLoad: PropTypes.func,
  onError: PropTypes.func,
  className: PropTypes.string,
  style: PropTypes.object,
};

const defaultProps = {
  srcSet: null,
  onLoad: null,
  onError: null,
  className: null,
  style: null,
};

class ImageLoader extends React.Component {
  constructor(props) {
    super(props);
    this.state = { status: props.src ? Status.LOADING : Status.PENDING };
    if (React.Children.count(props.children) < 2) {
      /* eslint-disable no-console */
      console.error('wrong # of children provided to ImageLoader');
      /* eslint-enable no-console */
    }
  }

  componentDidMount() {
    if (this.state.status === Status.LOADING) {
      this.createLoader();
    }
  }

  UNSAFE_componentWillReceiveProps(nextProps) {
    if (this.props.src !== nextProps.src) {
      this.setState({
        status: nextProps.src ? Status.LOADING : Status.PENDING,
      });
    }
  }

  componentDidUpdate() {
    if (this.state.status === Status.LOADING && !this.img) {
      this.createLoader();
    }
  }

  componentWillUnmount() {
    this.destroyLoader();
  }

  createLoader() {
    this.destroyLoader(); // We can only have one loader at a time.

    this.img = new Image();
    this.img.onload = this.handleLoad;
    this.img.onerror = this.handleError;
    this.img.src = this.props.src;

    // if srcSet is not passed in then use src for srcset
    // Setting srcset to a non-string is a bad idea. E.g. this.img.srcset = undefined actually sets srcset to the string "undefined", causing a load failure)
    this.img.srcset = this.props.srcSet || this.props.src;
  }

  destroyLoader() {
    if (this.img) {
      this.img.onload = null;
      this.img.onerror = null;
      this.img = null;
    }
  }

  handleLoad(event) {
    this.destroyLoader();
    this.setState({ status: Status.LOADED });

    if (this.props.onLoad) this.props.onLoad(event);
  }

  handleError(error) {
    this.destroyLoader();
    this.setState({ status: Status.FAILED });

    if (this.props.onError) this.props.onError(error);
  }

  render() {
    const { className, style, children } = this.props;
    const childrenArray = React.Children.toArray(children);
    const loadedElement = childrenArray[0];
    const loadingElement = childrenArray[1];
    const failedElement =
      childrenArray.length > 2 ? childrenArray[2] : loadingElement;

    return (
      <div className={className} style={style}>
        {this.state.status === Status.LOADED && loadedElement}

        {this.state.status === Status.FAILED && failedElement}

        {(this.state.status === Status.LOADING ||
          this.state.status === Status.PENDING) &&
          loadingElement}
      </div>
    );
  }
}

ImageLoader.propTypes = propTypes;
ImageLoader.defaultProps = defaultProps;

export default ImageLoader;
