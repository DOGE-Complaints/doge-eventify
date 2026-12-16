/**
 *
 * EmbeddedEvents
 */

import React from 'react';
import PropTypes from 'prop-types';
import { createSelector, createStructuredSelector } from 'reselect';
import { connect } from 'react-redux';
import cx from 'classnames';
import _ from 'lodash';
import axios from 'axios';

import EvtConfig from 'core/evt-config';
import { words, actionsMessages } from 'commonMessages';
import { makeSelectLocation } from 'core/router';
import { afficheActions } from 'services/api/actions';
import {
  makeSelectAffiches,
  makeSelectOrganisers,
  makeSelectIsAuthenticated,
} from 'services/api/selectors';
import { withViewport } from 'core/responsive';
import Link from 'containers/Link';
import ComponentLoading from 'core/components/ComponentLoading';
import MobileViewModeSwitcher from 'components/MobileViewModeSwitcher';
import OrganiserFollowButton from 'containers/OrganiserFollowButton';
import OrganiserMenu from 'components/OrganiserMenu';
import TwoWaySwitch from 'components/TwoWaySwitch';
import { Grid, Row, Col } from 'components/Grid';
import LocaleToggle from 'containers/LocaleToggle';
import EmbeddedEventsView from 'containers/EmbeddedEventsView';
import Organisers from 'pages/Organisers/Organisers';

import messages from './messages';
import './styles.scss';

const propTypes = {
  getAfficheById: PropTypes.func.isRequired,
  getAfficheByAlias: PropTypes.func.isRequired,
  viewport: PropTypes.object.isRequired,

  defaultView: PropTypes.oneOf(['events', 'organisers']),
  afficheId: PropTypes.number,
  afficheAlias: PropTypes.string,
  affiche: PropTypes.object,
  onlyOneOrganiser: PropTypes.object,
  hasPublishedOrganisers: PropTypes.bool,
  showFollowButton: PropTypes.bool,
};

const defaultProps = {
  defaultView: 'events',
  afficheId: null,
  afficheAlias: null,
  affiche: null,
  onlyOneOrganiserTitle: null,
  hasPublishedOrganisers: false,
  showFollowButton: false,
};

class EmbeddedEvents extends React.PureComponent {
  constructor(props) {
    super(props);

    this.state = {
      view: props.defaultView,
      afficheIsLoading: !props.affiche,
      organisersIsLoading: !props.hasPublishedOrganisers,
      hasPublishedOrganisers: props.hasPublishedOrganisers,
    };
  }

  componentDidMount() {
    const {
      afficheId,
      afficheAlias,
      getAfficheById,
      getAfficheByAlias,
    } = this.props;

    if (!this.state.afficheIsLoading) return;

    this.setState({
      afficheIsLoading: true,
    });

    let promise = null;
    if (afficheId) {
      promise = getAfficheById(afficheId);
    } else if (afficheAlias) {
      promise = getAfficheByAlias(afficheAlias);
    } else {
      this.setState({
        afficheIsLoading: false,
      });
    }

    if (promise) {
      promise
        .then(() => {
          this.setState({
            afficheIsLoading: false,
          });

          this.checkHasPublishedOrganisers();
        })
        .catch(() => {
          this.setState({
            afficheIsLoading: false,
          });
        });
    }
  }

  get showSwitcher() {
    const { affiche } = this.props;
    const {
      afficheIsLoading,
      organisersIsLoading,
      hasPublishedOrganisers,
    } = this.state;

    if (afficheIsLoading || organisersIsLoading) {
      return true;
    }

    const organisersIds = _.get(affiche, 'organisersIds', []);

    return _.every([
      _.get(affiche, 'searchConfig.showOrganisers', true),
      hasPublishedOrganisers,
      _.size(organisersIds) > 1,
    ]);
  }

  get showOrganiserMenu() {
    const { affiche } = this.props;

    return _.get(affiche, 'searchConfig.showOrganiserMenu', true);
  }

  get showLanguagesSelector() {
    const { affiche } = this.props;

    return _.get(affiche, 'searchConfig.showLanguagesSelector', true);
  }

  checkHasPublishedOrganisers = () => {
    const { affiche } = this.props;
    const organisersIds = _.get(affiche, 'organisersIds', []);
    const endpointParams = `/public?filter=id:in:${organisersIds.join(
      ' ',
    )}&fields=id`;

    if (!_.get(affiche, 'searchConfig.showOrganisers', true)) {
      this.setState({
        organisersIsLoading: false,
        hasPublishedOrganisers: false,
      });
    }

    axios
      .get(`${EvtConfig.stage.apiRootUrl}/organisers${endpointParams}`)
      .then(resp => {
        this.setState({
          organisersIsLoading: false,
          hasPublishedOrganisers: !_.isEmpty(resp.data),
        });
      });
  };

  handleSwitch = view => {
    this.setState({
      view,
    });
  };

  renderSwitcher = () => {
    const { viewport: { isMobile } } = this.props;
    const { view, afficheIsLoading, organisersIsLoading } = this.state;

    if (!this.showSwitcher || afficheIsLoading || organisersIsLoading) {
      return null;
    }

    return isMobile ? (
      <MobileViewModeSwitcher
        onChange={this.handleSwitch}
        currentMode={view}
        leftMessage={words.activities}
        rightMessage={messages.headerSwitcherOrganisersLabel}
        leftValue="events"
        rightValue="organisers"
      />
    ) : (
      <div styleName="buttons-container">
        <TwoWaySwitch
          onChange={this.handleSwitch}
          value={view}
          leftLabel={words.activities}
          leftValue="events"
          rightLabel={messages.headerSwitcherOrganisersLabel}
          rightValue="organisers"
        />
      </div>
    );
  };

  renderFollowButton = organiserId => {
    const { onlyOneOrganiser, viewport: { isMobile } } = this.props;
    const organiserTitle = _.get(onlyOneOrganiser, 'title');

    return (
      <OrganiserFollowButton
        organiserId={organiserId}
        organiserTitle={organiserTitle}
        message={actionsMessages.subscribeToEvents}
        activeMessage={actionsMessages.unsubscribe}
        onlySubscribeText
        styleName={
          isMobile ? 'follow-button--mobile' : 'follow-button--desktop'
        }
      />
    );
  };

  renderDesktopHeader() {
    const { affiche, showFollowButton } = this.props;
    const renderHeader = _.some([
      this.showLanguagesSelector,
      this.showOrganiserMenu,
      this.showSwitcher,
      showFollowButton,
    ]);

    if (!renderHeader) return null;

    const organisersIds = _.get(affiche, 'organisersIds', []);
    const afficheId = _.get(affiche, 'id', null);

    let headerSmCols = 6;
    if (this.showSwitcher) {
      headerSmCols = 4;
    }

    return (
      <div styleName="header">
        <Grid wide>
          <Row middle="xs" styleName="row">
            <Col xs={10} sm={headerSmCols}>
              {this.showOrganiserMenu && (
                <OrganiserMenu
                  container={this}
                  afficheId={afficheId}
                  openInNewTab
                />
              )}
            </Col>

            {this.showSwitcher && (
              <Col xs={10} sm={headerSmCols}>
                {this.renderSwitcher()}
              </Col>
            )}

            <Col styleName="language" xs={10} sm={headerSmCols}>
              {showFollowButton && this.renderFollowButton(organisersIds[0])}
              {this.showLanguagesSelector && <LocaleToggle multilanguageView />}
            </Col>
          </Row>
        </Grid>
      </div>
    );
  }

  renderMobileHeader() {
    const { affiche, showFollowButton } = this.props;
    const renderHeader = _.some([
      this.showLanguagesSelector,
      this.showSwitcher,
      showFollowButton,
    ]);

    if (!renderHeader) return null;

    const { view } = this.state;
    const organisersIds = _.get(affiche, 'organisersIds', []);

    const headerStyleNames = cx('mobile-header', {
      'mobile-header--organisers': view === 'organisers',
    });

    return (
      <div styleName={headerStyleNames}>
        {showFollowButton && this.renderFollowButton(organisersIds[0])}

        {this.showSwitcher && this.renderSwitcher()}

        {this.showLanguagesSelector && (
          <div styleName="language-mobile">
            <Link to="/my-languages">
              <LocaleToggle multilanguageView noClick />
            </Link>
          </div>
        )}
      </div>
    );
  }

  render() {
    const { affiche, viewport: { isMobile } } = this.props;
    const { view, afficheIsLoading } = this.state;
    const isEventsView = view === 'events';
    const organisersIds = _.get(affiche, 'organisersIds', []);
    return (
      <div>
        {isMobile ? this.renderMobileHeader() : this.renderDesktopHeader()}
        <div styleName="content">
          {isEventsView ? (
            afficheIsLoading || !affiche ? (
              <ComponentLoading fullPage />
            ) : (
              <EmbeddedEventsView affiche={affiche} />
            )
          ) : (
            <Organisers organisersIds={organisersIds} withoutAdd />
          )}
        </div>
      </div>
    );
  }
}

EmbeddedEvents.propTypes = propTypes;
EmbeddedEvents.defaultProps = defaultProps;

const makeSelectOptionsFromLocation = () =>
  createSelector(makeSelectLocation(), location =>
    _.get(location, 'query', {}),
  );

const makeSelectDefaultViewFromLocation = () =>
  createSelector(makeSelectOptionsFromLocation(), options =>
    _.get(options, 'view'),
  );

const makeSelectAfficheIdFromLocation = () =>
  createSelector(makeSelectOptionsFromLocation(), options => {
    const afficheId = _.get(options, 'affiche-id', null);

    return afficheId ? parseInt(afficheId, 10) : null;
  });

const makeSelectAfficheAliasFromLocation = () =>
  createSelector(makeSelectOptionsFromLocation(), options =>
    _.get(options, 'affiche-alias', null),
  );

const affichesSelector = makeSelectAffiches();

const afficheSelector = createSelector(
  makeSelectAfficheIdFromLocation(),
  makeSelectAfficheAliasFromLocation(),
  affichesSelector,
  (afficheId, afficheAlias, affiches) => {
    if (afficheId) {
      return _.get(affiches, afficheId, null);
    } else if (afficheAlias) {
      return _.find(affiches, ['alias', afficheAlias], null);
    }

    return null;
  },
);

const onlyOneOrganiserSelector = createSelector(
  afficheSelector,
  makeSelectOrganisers(),
  (affiche, organisers) => {
    const organisersIds = _.get(affiche, 'organisersIds');
    const onlyOneOrganiser =
      _.isArray(organisersIds) && organisersIds.length === 1;

    return onlyOneOrganiser ? _.get(organisers, organisersIds[0], null) : null;
  },
);

const showFollowButtonSelector = createSelector(
  onlyOneOrganiserSelector,
  makeSelectIsAuthenticated(),
  makeSelectOrganisers(),
  (organiser, isAuthenticated, organisers) => {
    if (!organiser || !isAuthenticated) return false;

    const organiserId = _.get(organiser, 'id');

    return !_.get(organisers, [organiserId, 'follow'], false);
  },
);

const mapStateToProps = createStructuredSelector({
  defaultView: makeSelectDefaultViewFromLocation(),
  afficheId: makeSelectAfficheIdFromLocation(),
  afficheAlias: makeSelectAfficheAliasFromLocation(),
  affiche: afficheSelector,
  showFollowButton: showFollowButtonSelector,
  onlyOneOrganiser: onlyOneOrganiserSelector,
});

function mapDispatchToProps(dispatch) {
  return {
    getAfficheById: id => dispatch(afficheActions.loadById(id)),
    getAfficheByAlias: alias => dispatch(afficheActions.loadByAlias(alias)),
  };
}

export default connect(mapStateToProps, mapDispatchToProps)(
  withViewport()(EmbeddedEvents),
);
