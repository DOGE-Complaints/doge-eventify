/**
 *
 * EventsViewList
 *
 */

import React from 'react';
import PropTypes from 'prop-types';
import {
  WindowScroller,
  CellMeasurer,
  CellMeasurerCache,
  AutoSizer,
  List,
} from 'react-virtualized';
import { FormattedHTMLMessage } from 'react-intl';
import _ from 'lodash';

import withUIFlags from 'containers/UIFlags';
import Link from 'containers/Link';
import EventCard from 'components/EventCard';
import langIcon from './lang.svg';
import messages from './messages';
import './styles.scss';

const propTypes = {
  list: PropTypes.arrayOf(PropTypes.object),
  defaultHeight: PropTypes.number,
  defaultWidth: PropTypes.number,
  UIFlags: PropTypes.object,
  openInNewTab: PropTypes.bool,
  showLangAlertIfNeed: PropTypes.bool,
  showOrganiserTitleInCards: PropTypes.bool,
  onlyApprovedOrganiserTitle: PropTypes.bool,
  isEmbedded: PropTypes.bool,
};

const defaultProps = {
  list: [],
  gutterSize: 8,
  defaultHeight: 140,
  defaultWidth: 280,
  UIFlags: {},
  openInNewTab: false,
  showLangAlertIfNeed: true,
  showOrganiserTitleInCards: false,
  onlyApprovedOrganiserTitle: false,
  isEmbedded: false,
};

class EventsViewList extends React.PureComponent {
  constructor(props) {
    super(props);

    this.columnWidth = props.defaultWidth;

    this.cache = new CellMeasurerCache({
      defaultHeight: props.defaultHeight,
      defaultWidth: props.defaultWidth,
      fixedWidth: true,
    });
  }

  UNSAFE_componentWillReceiveProps(nextProps) {
    if (
      this.props.list.length !== nextProps.list.length &&
      this.windowScroller
    ) {
      this.windowScroller.forceUpdate();
    }
  }

  rowRenderer = ({ index, key, style, parent }) => {
    const {
      openInNewTab,
      showOrganiserTitleInCards,
      onlyApprovedOrganiserTitle,
      isEmbedded,
    } = this.props;
    const data = this.props.list[index];

    return (
      <CellMeasurer
        cache={this.cache}
        columnIndex={0}
        key={key}
        parent={parent}
        rowIndex={index}
      >
        <div style={style} styleName="row">
          <EventCard
            {...data}
            expandable={false}
            onAgeCategoryClick={() => {}}
            onSaveEvent={() => {}}
            openInNewTab={openInNewTab}
            isEmbedded={isEmbedded}
            withOrganiserTitle={showOrganiserTitleInCards}
            onlyApprovedOrganiserTitle={onlyApprovedOrganiserTitle}
          />
        </div>
      </CellMeasurer>
    );
  };

  renderAutoSizer = ({ height, scrollTop, onChildScroll }) => {
    this.height = height;
    this.scrollTop = scrollTop;

    return (
      <AutoSizer height={height} scrollTop={this.scrollTop} disableHeight>
        {({ isScrolling, width }) => (
          <List
            autoHeight
            height={height}
            isScrolling={isScrolling}
            onScroll={onChildScroll}
            rowCount={this.props.list.length}
            rowRenderer={this.rowRenderer}
            scrollTop={scrollTop}
            deferredMeasurementCache={this.cache}
            rowHeight={this.cache.rowHeight}
            width={width}
          />
        )}
      </AutoSizer>
    );
  };

  storeWindowScrollerRef = windowScroller => {
    this.windowScroller = windowScroller;
  };

  renderLangAlert = () => {
    return (
      <div styleName="alert">
        <div styleName="alert__icon">
          <img src={langIcon} alt="" />
        </div>
        <Link to="/my-languages">
          <div styleName="alert__desc">
            <FormattedHTMLMessage {...messages.alertDesc} />
          </div>
        </Link>
      </div>
    );
  };

  render() {
    const { list, UIFlags, showLangAlertIfNeed } = this.props;
    const langDialogShown = _.get(UIFlags, 'langDialogShown', false);
    const showLangAlert = showLangAlertIfNeed && !langDialogShown;

    return (
      <div>
        {showLangAlert && this.renderLangAlert()}

        {!_.isEmpty(list) && (
          <div styleName="container">
            <WindowScroller ref={this.storeWindowScrollerRef}>
              {this.renderAutoSizer}
            </WindowScroller>
          </div>
        )}
      </div>
    );
  }
}

EventsViewList.propTypes = propTypes;
EventsViewList.defaultProps = defaultProps;

export default withUIFlags(EventsViewList);
