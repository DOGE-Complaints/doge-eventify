/**
 * DemoProfiles
 */

import PropTypes from 'prop-types';
import React from 'react';
import { connect } from 'react-redux';
import { FormattedMessage } from 'react-intl';
import _ from 'lodash';
import axios from 'axios';

import EvtConfig from 'core/evt-config';
import { replace as replaceLocationAction } from 'core/router';
import { MediaQuery } from 'core/responsive';
import { actions as modalActions } from 'containers/ModalProvider';
import ComponentLoading from 'core/components/ComponentLoading';
import {
  CreateProfileButton,
  CreateProfileModal,
} from 'components/OrganiserWizard';
import DemoProfilesHeader from 'components/DemoProfilesHeader';
import OrganiserProfileCard from 'components/OrganiserProfileCard';
import { Grid, Row, Col } from 'components/Grid';
import organiserMenuMessages from 'components/OrganiserMenu/messages';
import { makeSelectLocale } from 'services/intl';
import './styles.scss';

const propTypes = {
  locale: PropTypes.string.isRequired,
  replaceLocation: PropTypes.func.isRequired,
  showModal: PropTypes.func.isRequired,

  action: PropTypes.string,
};

const defaultProps = {
  action: null,
};

const STATES = {
  NOT_LOADED: 'NOT_LOADED',
  LOADING: 'LOADING',
  SUCCESS: 'SUCCESS',
  ERROR: 'ERROR',
};

export class DemoProfiles extends React.Component {
  constructor(props) {
    super(props);

    const { initialData, error, locale } = props;
    let status;

    if (!_.has(initialData, locale)) {
      status = STATES.LOADING;
    } else if (error) {
      status = STATES.ERROR;
    } else {
      status = STATES.SUCCESS;
    }

    this.state = {
      status,
      profilesByLocale: initialData,
    };
  }

  componentDidMount() {
    const { locale, action, showModal, replaceLocation } = this.props;
    const { status } = this.state;
    const immediatelyShowCreateProfileModal = action === 'new';

    if (immediatelyShowCreateProfileModal) {
      showModal({
        component: CreateProfileModal,
        skipInitialAnimation: true,
        onHide: () => {
          replaceLocation('/demo-profiles');
        },
      });
    }

    if (status === STATES.LOADING) {
      this.loadProfilesForLocale(locale).then(({ status, data }) => {
        if (status < 200 || status >= 400) {
          this.setState({
            status: STATES.ERROR,
          });
        }

        this.setState({
          status: STATES.SUCCESS,
          profilesByLocale: {
            ...this.state.profilesByLocale,
            [locale]: data,
          },
        });
      });
    }
  }

  loadProfilesForLocale = locale =>
    axios.get(`${EvtConfig.stage.apiRootUrl}/organisers/demo/${locale}`);

  renderCards = isDesktop => {
    const { locale } = this.props;
    const { profilesByLocale } = this.state;
    const profiles = _.get(profilesByLocale, locale, []);
    const rows = _.chunk(profiles, isDesktop ? 3 : 2);

    return (
      <div styleName="profiles-list">
        {rows.map(row => (
          <Row
            key={`${_.map(row, 'id').join('-')}`}
            styleName="profiles-list__row"
          >
            {row.map(profile => (
              <Col
                key={profile.id}
                styleName="profiles-list__row__item"
                xs={12}
                sm={6}
                md={4}
              >
                <OrganiserProfileCard {...profile} />
              </Col>
            ))}
          </Row>
        ))}
      </div>
    );
  };

  renderCreateProfileButton() {
    return (
      <div styleName="create-profile-btn-wrap">
        <CreateProfileButton styleName="create-profile-btn">
          <FormattedMessage {...organiserMenuMessages.navLinkCreateProfile} />
        </CreateProfileButton>
      </div>
    );
  }

  renderMainContent() {
    return (
      <main styleName="content">
        <MediaQuery maxWidth={767}>
          {this.renderCreateProfileButton()}
        </MediaQuery>

        <MediaQuery minWidth={992}>{this.renderCards}</MediaQuery>

        <MediaQuery maxWidth={767}>
          {this.renderCreateProfileButton()}
        </MediaQuery>
      </main>
    );
  }

  render() {
    const { status } = this.state;
    let content = <ComponentLoading fullPage />;
    if (status === STATES.SUCCESS) {
      content = this.renderMainContent();
    } else if (status === STATES.ERROR) {
      content = <p>Ooops, something went wrong</p>;
    }

    return (
      <div>
        <DemoProfilesHeader />

        <Grid maxWidth={1356} wide>
          {content}
        </Grid>
      </div>
    );
  }
}

DemoProfiles.propTypes = propTypes;
DemoProfiles.defaultProps = defaultProps;

const localeSelector = makeSelectLocale();
const availableLocales = ['en', 'ru'];

function mapStateToProps(state) {
  const locale = localeSelector(state).toLowerCase();

  return {
    locale: availableLocales.includes(locale) ? locale : availableLocales[0],
  };
}

function mapDispatchToProps(dispatch) {
  return {
    replaceLocation: (...args) => dispatch(replaceLocationAction(...args)),
    showModal: (...args) => dispatch(modalActions.showModal(...args)),
  };
}

export default connect(mapStateToProps, mapDispatchToProps)(DemoProfiles);
