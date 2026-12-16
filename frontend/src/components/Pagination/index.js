/**
 * Pagination
 */

import PropTypes from 'prop-types';
import React from 'react';
import { FormattedMessage } from 'react-intl';
import _ from 'lodash';
import cx from 'classnames';

import { withViewport } from 'core/responsive';
import Link from 'containers/Link';
import { actionsMessages, words } from 'commonMessages';
import Spinner from 'core/components/Spinner';

import PrevNextButton from './PrevNextButton';
import './styles.scss';

const propTypes = {
  loadItemsByPage: PropTypes.func.isRequired,
  viewport: PropTypes.object.isRequired,

  withLoadMore: PropTypes.bool,
  onLoadMoreClick: PropTypes.func,
  limit: PropTypes.number,
  currentPage: PropTypes.number,
  currentCount: PropTypes.number,
  currentNumberOfItems: PropTypes.number,
  totalPages: PropTypes.number,
  totalItems: PropTypes.number,
  isLoading: PropTypes.bool,
  style: PropTypes.object,
};
const defaultProps = {
  withLoadMore: false,
  onLoadMoreClick: null,
  limit: 12,
  currentPage: 1,
  currentCount: 12,
  currentNumberOfItems: 12,
  totalPages: 1,
  totalItems: null,
  isLoading: false,
  style: {},
};

class Pagination extends React.PureComponent {
  handleLoadMoreClick = e => {
    const { onLoadMoreClick } = this.props;
    e.preventDefault();

    onLoadMoreClick();
  };

  handlePrevClick = e => {
    const { loadItemsByPage, currentPage } = this.props;
    e.preventDefault();

    loadItemsByPage(currentPage - 1);
  };

  handleNextClick = e => {
    const { loadItemsByPage, currentPage } = this.props;
    e.preventDefault();

    loadItemsByPage(currentPage + 1);
  };

  handlePageClick = e => {
    const { loadItemsByPage } = this.props;
    e.preventDefault();

    loadItemsByPage(e.target.value);
  };

  renderCounter() {
    const {
      limit,
      currentPage,
      currentCount,
      currentNumberOfItems,
      totalItems,
    } = this.props;
    const zeroBasedPageIndex =
      currentNumberOfItems > currentCount && currentPage !== 1
        ? currentPage - 2
        : currentPage - 1;
    const start = zeroBasedPageIndex * limit + 1;
    const end = zeroBasedPageIndex * limit + currentNumberOfItems;

    return (
      <span>
        {`${start} - ${end} `}
        <FormattedMessage {...words.of} /> {totalItems}
      </span>
    );
  }

  renderPages() {
    const { currentPage, totalPages, viewport: { isMobile } } = this.props;

    const pages = _.range(1, totalPages + 1);

    const reducedPages = pages.reduce((acc, page) => {
      const showNumber = _.some([
        page === currentPage,
        page === 1,
        page === totalPages,
        page === currentPage - 1,
        page === currentPage + 1,
        page === 3 && currentPage === 1,
      ]);

      if (showNumber) return [...acc, page];
      if (page === 2 || page === totalPages - 1) return [...acc, '...'];

      return acc;
    }, []);

    let finalPages = reducedPages;
    if (isMobile && finalPages.length === 7) {
      finalPages = _.without(reducedPages, currentPage + 1, currentPage - 1);
    }

    return finalPages.map(page => {
      const isActivePage = page === currentPage;
      const isDots = page === '...';
      const pageStyleName = cx('page-number', {
        'page-number--active': isActivePage,
        'page-number--dots': isDots,
      });

      return (
        <button
          key={page}
          type="button"
          value={page}
          styleName={pageStyleName}
          onClick={this.handlePageClick}
          disabled={isActivePage || isDots}
        >
          {page}
        </button>
      );
    });
  }

  renderPaging() {
    const { currentPage, totalPages } = this.props;
    const showLeftArrow = currentPage !== 1;
    const showRighttArrow = currentPage !== totalPages;

    return (
      <div styleName="paging-container">
        {showLeftArrow && (
          <PrevNextButton direction="prev" onClick={this.handlePrevClick} />
        )}

        {this.renderPages()}

        {showRighttArrow && (
          <PrevNextButton direction="next" onClick={this.handleNextClick} />
        )}
      </div>
    );
  }

  render() {
    const {
      withLoadMore,
      currentPage,
      totalPages,
      isLoading,
      style,
    } = this.props;
    const showLoadMore = withLoadMore && currentPage !== totalPages;

    return (
      <div styleName="container" style={style}>
        {isLoading ? (
          <Spinner theme="dots" />
        ) : (
          <div>
            {showLoadMore && (
              <button
                type="button"
                styleName="button"
                onClick={this.handleLoadMoreClick}
              >
                <FormattedMessage {...actionsMessages.loadMore} />
              </button>
            )}

            {isLoading && !showLoadMore && <Spinner theme="dots" />}

            <div>
              {this.renderPaging()}
              {this.renderCounter()}
            </div>
          </div>
        )}
      </div>
    );
  }
}

Pagination.propTypes = propTypes;
Pagination.defaultProps = defaultProps;

export default withViewport()(Pagination);
