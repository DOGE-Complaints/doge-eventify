/**
 * EventsViewList
 */

import PropTypes from 'prop-types';

import React from 'react';
import { FormattedMessage } from 'react-intl';
import _ from 'lodash';

import { withViewport } from 'core/responsive';
import Page from './Page';
import './styles.scss';

const propTypes = {
  emptyListMessage: PropTypes.object.isRequired,
  viewport: PropTypes.object.isRequired,
  onSaveEvent: PropTypes.func.isRequired,

  pages: PropTypes.object,
  onEventAgeCategoryClick: PropTypes.func,
  showHolders: PropTypes.bool,
  openInNewTab: PropTypes.bool,
  showEventCardLocation: PropTypes.bool,
  showOrganiserTitleInCards: PropTypes.bool,
  onlyApprovedOrganiserTitle: PropTypes.bool,
  isEmbedded: PropTypes.bool,
  smCols: PropTypes.number,
  mdCols: PropTypes.number,
};

const defaultProps = {
  pages: [],
  showHolders: false,
  openInNewTab: false,
  showEventCardLocation: true,
  showOrganiserTitleInCards: false,
  onlyApprovedOrganiserTitle: false,
  isEmbedded: false,
  smCols: 2,
  mdCols: 3,
};

class EventsViewList extends React.PureComponent {
  renderEmptyListMessage() {
    const { emptyListMessage } = this.props;
    return (
      <div styleName="empty-list-message" key="emptyMessage">
        <FormattedMessage {...emptyListMessage} />
      </div>
    );
  }

  renderCardHolders() {
    const { smCols, mdCols, viewport: { isTablet } } = this.props;
    const cols = isTablet ? smCols : mdCols;
    return (
      <div styleName="holders">
        {_.range(cols).map(colKey => (
          <div styleName="holders__col" key={`holderCol_${colKey}`}>
            {_.range(4).map(k => (
              <div styleName="holder" key={`holder_${k}`}>
                <div styleName="holder_rows" />
              </div>
            ))}
          </div>
        ))}
      </div>
    );
  }

  renderPages() {
    const {
      pages,
      onEventAgeCategoryClick,
      onSaveEvent,
      openInNewTab,
      isEmbedded,
      showEventCardLocation,
      showOrganiserTitleInCards,
      onlyApprovedOrganiserTitle,
      smCols,
      mdCols,
      viewport: { isTablet },
    } = this.props;
    const cols = isTablet ? smCols : mdCols;

    return _.isEmpty(pages)
      ? this.renderEmptyListMessage()
      : _.map(pages, (page, index) => {
          return (
            <Page
              key={index}
              cols={cols}
              items={page}
              onEventAgeCategoryClick={onEventAgeCategoryClick}
              onSaveEvent={onSaveEvent}
              openInNewTab={openInNewTab}
              showEventCardLocation={showEventCardLocation}
              showOrganiserTitleInCards={showOrganiserTitleInCards}
              onlyApprovedOrganiserTitle={onlyApprovedOrganiserTitle}
              isEmbedded={isEmbedded}
            />
          );
        });
  }

  render() {
    const { showHolders } = this.props;

    return (
      <div styleName="events">
        <div styleName="events__list">
          {showHolders ? this.renderCardHolders() : this.renderPages()}
        </div>
      </div>
    );
  }
}

EventsViewList.propTypes = propTypes;
EventsViewList.defaultProps = defaultProps;

export default withViewport()(EventsViewList);
