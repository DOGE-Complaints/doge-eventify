/**
 * Organisers
 */

import PropTypes from 'prop-types';
import React from 'react';
import { FormattedMessage } from 'react-intl';
import axios from 'axios';
import _ from 'lodash';

import EvtConfig from 'core/evt-config';
import ComponentLoading from 'core/components/ComponentLoading';
import { actionsMessages } from 'commonMessages';
import { CreateProfileButton } from 'components/OrganiserWizard';
import OrganiserProfileCard from 'components/OrganiserProfileCard';
import { Grid, Row, Col } from 'components/Grid';
import LoadMoreButton from 'components/LoadMoreButton';
import './styles.scss';

const propTypes = {
  initialState: PropTypes.object,
  organisersIds: PropTypes.array,
  withoutAdd: PropTypes.bool,
};

const defaultProps = {
  initialState: {},
  organisersIds: [],
  withoutAdd: false,
};

const STATES = {
  NOT_LOADED: 'NOT_LOADED',
  LOADING: 'LOADING',
  SUCCESS: 'SUCCESS',
  ERROR: 'ERROR',
};

export class Organisers extends React.PureComponent {
  static async loadProfiles(params = {}, organisersIds = []) {
    const endpointParams = _.isEmpty(organisersIds)
      ? '/last'
      : `/public?filter=id:in:${organisersIds.join(' ')}`;
    const paramsWithFields = _.merge(
      {},
      {
        params: {
          fields: 'id,alias,title,format,tags,images,coverMediaId',
          limit: 11,
        },
      },
      params,
    );

    return axios.get(
      `${EvtConfig.stage.apiRootUrl}/organisers${endpointParams}`,
      paramsWithFields,
    );
  }

  constructor(props) {
    super(props);

    const { initialState } = props;
    let status = STATES.LOADING;
    const profiles = _.get(initialState, 'profiles', []);
    const page = _.get(initialState, 'page', 1);
    const totalPages = _.get(initialState, 'totalPages', -1);

    if (_.size(profiles) && totalPages > 0) {
      status = STATES.SUCCESS;
    }

    this.state = {
      status,
      profiles,
      page,
      totalPages,
      isPageLoading: false,
    };
  }

  componentDidMount() {
    if (this.state.status === STATES.SUCCESS) {
      return;
    }

    const { organisersIds } = this.props;

    Organisers.loadProfiles({}, organisersIds)
      .then(({ status, data, headers }) => {
        if (status < 200 || status >= 400) {
          this.setState({
            status: STATES.ERROR,
          });
        }

        this.setState({
          status: STATES.SUCCESS,
          profiles: data,
          page: 1,
          totalPages: _.toNumber(_.get(headers, 'x-total-pages')),
        });
      })
      .catch(() => {
        this.setState({
          status: STATES.ERROR,
        });
      });
  }

  loadNextPage = () => {
    const { organisersIds } = this.props;
    const { page } = this.state;

    this.setState({
      isPageLoading: true,
    });

    return Organisers.loadProfiles(
      { params: { page: page + 1 } },
      organisersIds,
    ).then(({ status, data, headers }) => {
      if (status >= 200 && status < 400) {
        this.setState({
          profiles: [...this.state.profiles, ...data],
          page: _.toNumber(_.get(headers, 'x-current-page')),
          totalPages: _.toNumber(_.get(headers, 'x-total-pages')),
          isPageLoading: false,
        });
      } else {
        this.setState({
          isPageLoading: false,
        });
      }
    });
  };

  renderCards = () => {
    const { withoutAdd } = this.props;
    const { profiles, page, totalPages, isPageLoading } = this.state;

    return (
      <div styleName="profiles-list">
        <Row styleName="profiles-list__row">
          {!withoutAdd && (
            <Col styleName="profiles-list__row__item" xs={12} sm={6} md={4}>
              {this.renderCreateProfileButton()}
            </Col>
          )}

          {profiles.map(profile => (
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

        {page !== totalPages && (
          <LoadMoreButton
            onClick={this.loadNextPage}
            isLoading={isPageLoading}
          />
        )}
      </div>
    );
  };

  renderCreateProfileButton() {
    return (
      <div styleName="create-profile-btn-wrap">
        <CreateProfileButton styleName="create-profile-btn">
          <svg
            xmlns="http://www.w3.org/2000/svg"
            width="64"
            height="64"
            viewBox="0 0 64 64"
            styleName="create-profile-btn__icon"
          >
            <g fill="currentColor" fillRule="evenodd">
              <path d="M0 29h64v6H0z" />
              <path d="M29 0h6v64h-6z" />
            </g>
          </svg>
          <div className="create-profile-btn__text">
            <FormattedMessage {...actionsMessages.createMyOwnFreePage} />
          </div>
        </CreateProfileButton>
      </div>
    );
  }

  render() {
    const { status } = this.state;
    let content = <ComponentLoading fullPage />;
    if (status === STATES.SUCCESS) {
      content = <main styleName="content">{this.renderCards()}</main>;
    } else if (status === STATES.ERROR) {
      content = <p>Ooops, something went wrong</p>;
    }

    return (
      <div>
        <Grid maxWidth={1356} wide>
          {content}
        </Grid>
      </div>
    );
  }
}

Organisers.propTypes = propTypes;
Organisers.defaultProps = defaultProps;

export default Organisers;
