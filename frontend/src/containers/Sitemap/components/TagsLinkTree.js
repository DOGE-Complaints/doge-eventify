import PropTypes from 'prop-types';
import React from 'react';
import cx from 'classnames';
import MediaQuery from 'react-responsive';
import _ from 'lodash';

import Translate from 'containers/Translate';
import Link from 'containers/Link';
import Collapse from 'components/Collapse';
import './styles.scss';

const propTypes = {
  nodes: PropTypes.arrayOf(PropTypes.object).isRequired,
  language: PropTypes.string.isRequired,

  pathUrl: PropTypes.string,
};

const defaultProps = {
  pathUrl: '/',
};

class TagsLinkTree extends React.Component {
  constructor(props) {
    super(props);

    this.state = {
      expanded: this.getExpandedParents(props),
    };
  }

  getExpandedParents = ({ nodes }) => {
    return _.reduce(
      nodes,
      (acc, node) => {
        if (_.isEmpty(node.children)) return acc;

        return [...acc, node.id];
      },
      [],
    );
  };

  handleCollapseButtonClick = e => {
    e.preventDefault();
    const nodeId = parseInt(e.currentTarget.value, 10);
    const expanded = _.includes(this.state.expanded, nodeId)
      ? _.without(this.state.expanded, nodeId)
      : _.concat(this.state.expanded, nodeId);

    this.setState({
      expanded,
    });
  };

  renderCollapseButtonIcon = isDesktop =>
    isDesktop ? (
      <svg
        xmlns="http://www.w3.org/2000/svg"
        viewBox="0 0 18 18"
        styleName="tags__toggle__icon"
      >
        <g fill="none" fillRule="evenodd">
          <path stroke="currentColor" d="M.5.5h17v17H.5z" />
          <g fill="currentColor">
            <path d="M3 8h12v2H3z" />
            <path
              d="M8 3h2v12H8z"
              styleName="tags__toggle__icon__vertical-line"
            />
          </g>
        </g>
      </svg>
    ) : (
      <svg
        width="24"
        height="24"
        xmlns="http://www.w3.org/2000/svg"
        styleName="tags__toggle__icon"
      >
        <g fill="none" fillRule="evenodd">
          <path stroke="currentColor" d="M.5.5h23v23H.5z" />
          <path fill="currentColor" d="M4 11h16v2H4z" />
          <path
            fill="currentColor"
            d="M11 4h2v16h-2z"
            styleName="tags__toggle__icon__vertical-line"
          />
        </g>
      </svg>
    );

  renderCollapseButton = node => {
    if (_.isEmpty(node.children)) {
      return <span styleName="tags__fake-arrow" />;
    }

    const { expanded } = this.state;
    const styleName = cx('tags__toggle', {
      'tags__toggle--collapsed': !_.includes(expanded, node.id),
    });

    return (
      <button
        type="button"
        styleName={styleName}
        value={node.id}
        onClick={this.handleCollapseButtonClick}
      >
        <MediaQuery minWidth={992}>{this.renderCollapseButtonIcon}</MediaQuery>
      </button>
    );
  };

  renderNode = node => {
    const { pathUrl, language } = this.props;
    const link = `${pathUrl}/${node.id}?lang=${language}`;
    const styleName = cx('tag-link', {
      'tag-link--nested': _.isEmpty(node.children),
    });

    return (
      <Link to={link} key={node.id} styleName={styleName}>
        <Translate value={node.title} />
      </Link>
    );
  };

  renderChildren = node => {
    const { children } = node;
    if (_.isEmpty(children)) {
      return null;
    }

    const { expanded } = this.state;
    const isOpened = _.includes(expanded, node.id);

    return (
      <Collapse
        isOpened={isOpened}
        unmountClosed
        hasNestedCollapse
        forceInitialAnimation
      >
        <div styleName="tags__node__children">
          {children.map(child => this.renderNode(child))}
        </div>
      </Collapse>
    );
  };

  render() {
    const { nodes } = this.props;

    return (
      <div styleName="tags">
        {nodes.map(node => {
          return (
            <div styleName="tags__node" key={node.id}>
              <div styleName="tags__node__inner">
                {this.renderCollapseButton(node)}
                {this.renderNode(node)}
              </div>
              {this.renderChildren(node)}
            </div>
          );
        })}
      </div>
    );
  }
}

TagsLinkTree.propTypes = propTypes;
TagsLinkTree.defaultProps = defaultProps;

export default TagsLinkTree;
