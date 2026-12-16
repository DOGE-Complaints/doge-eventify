/**
 * AfficheUIConfigForm
 */

import React from 'react';
import PropTypes from 'prop-types';
import { FormattedMessage } from 'react-intl';
import { Field } from 'redux-form';
import { connect } from 'react-redux';
import { createSelector, createStructuredSelector } from 'reselect';
import _ from 'lodash';

import dataStates from 'constants/dataStates';
import { actionsMessages } from 'commonMessages';
import { afficheActions } from 'services/api/actions';
import { makeSelectAffiches } from 'services/api/selectors';
import { addNotification } from 'core/notifications';
import ComponentLoading from 'core/components/ComponentLoading';
import { Row, Col } from 'components/Grid';
import renderCheckbox from 'components/Checkbox/render';
import Heading from 'components/Heading';
import Button from 'components/Button';
import Form from './Form';
import messages from './messages';
import './styles.scss';

const propTypes = {
  afficheId: PropTypes.oneOfType([PropTypes.number, PropTypes.string])
    .isRequired,
  loadAffiche: PropTypes.func.isRequired,
  updateAffiche: PropTypes.func.isRequired,
  addUpdateSuccessNotification: PropTypes.func.isRequired,
  addUpdateFailNotification: PropTypes.func.isRequired,

  afficheUIConfig: PropTypes.object,
};
const defaultProps = {
  afficheUIConfig: null,
};

const checkboxGroups = [
  [
    'showHorizontalFilters',
    'showAdultPresence',
    'showDatePeriod',
    'showWeekDays',
    'showLanguages',
    'showAgeCategories',
  ],

  [
    'showVerticalFilters',
    'showMap',
    'showCities',
    'showPlaces',
    'showFormats',
    'showTags',
  ],

  [
    'showOrganisers',
    'showEventCardLocation',
    'showOrganiserTitleInCards',
    'showOrganiserMenu',
    'showLanguagesSelector',
  ],
];

class AfficheUIConfigForm extends React.PureComponent {
  constructor(props) {
    super(props);

    this.state = {
      dataState: props.afficheUIConfig
        ? dataStates.loaded
        : dataStates.notAsked,
      formSubmitting: false,
    };
  }

  componentDidMount() {
    const { afficheId } = this.props;

    if (this.state.dataState === dataStates.notAsked) {
      this.loadAffiche(afficheId);
    }
  }

  UNSAFE_componentWillReceiveProps(nextProps) {
    const { afficheId } = this.props;

    if (nextProps.afficheId !== afficheId) {
      this.loadAffiche(nextProps.afficheId);
    }
  }

  handleSubmit = values => {
    const { afficheId, updateAffiche } = this.props;

    this.setState({
      formSubmitting: true,
    });

    return updateAffiche(afficheId, {
      searchConfig: values,
    }).then(resp => {
      this.setState({
        formSubmitting: false,
      });

      if (resp.payload.error) {
        return Promise.reject(new Error(resp.payload.code));
      }
      return resp;
    });
  };

  handleSubmitSuccess = () => {
    this.props.addUpdateSuccessNotification();
  };

  handleSubmitFail = () => {
    this.props.addUpdateFailNotification();
  };

  loadAffiche = id => {
    this.setState({
      dataState: dataStates.loading,
    });

    this.props.loadAffiche(id).then(({ error }) => {
      this.setState({
        dataState: error ? dataStates.error : dataStates.loaded,
      });
    });
  };

  renderCheckbox = name => {
    const { formSubmitting } = this.state;
    const labelIntl = _.get(messages, `${name}Label`, null);
    return (
      <div key={name} styleName="field">
        <Field
          name={name}
          label={name}
          labelIntl={labelIntl}
          disabled={formSubmitting}
          component={renderCheckbox}
        />
      </div>
    );
  };

  render() {
    const { dataState, formSubmitting } = this.state;
    const { afficheUIConfig } = this.props;

    let mainContent;
    if (dataState === dataStates.notAsked || dataState === dataStates.loading) {
      mainContent = <ComponentLoading minHeight={200} />;
    } else if (dataState === dataStates.error) {
      mainContent = <span>Error</span>;
    } else {
      mainContent = (
        <Form
          onSubmit={this.handleSubmit}
          onSubmitSuccess={this.handleSubmitSuccess}
          onSubmitFail={this.handleSubmitFail}
          initialValues={afficheUIConfig}
        >
          <Row>
            {checkboxGroups.map((group, groupIndex) => {
              return (
                <Col key={groupIndex} xs={12} sm={6}>
                  <div styleName="checkbox-group">
                    {group.map(this.renderCheckbox)}
                  </div>
                </Col>
              );
            })}
          </Row>

          <Button type="success" disabled={formSubmitting} submit>
            <FormattedMessage {...actionsMessages.saveText} />
          </Button>
        </Form>
      );
    }

    return (
      <div styleName="container">
        <Heading level={2}>
          <FormattedMessage {...messages.header} />
        </Heading>

        {mainContent}
      </div>
    );
  }
}

AfficheUIConfigForm.propTypes = propTypes;
AfficheUIConfigForm.defaultProps = defaultProps;

const affichesSelector = makeSelectAffiches();
const afficheByIdSelector = createSelector(
  (state, props) => _.get(props, 'afficheId', null),
  affichesSelector,
  (afficheId, affiches) => _.get(affiches, afficheId, null),
);
const afficheUIConfigSelector = createSelector(afficheByIdSelector, affiche =>
  _.get(affiche, 'searchConfig', null),
);

export default connect(
  createStructuredSelector({
    afficheUIConfig: afficheUIConfigSelector,
  }),
  dispatch => ({
    loadAffiche: id => dispatch(afficheActions.loadById(id)),
    updateAffiche: (id, data) => dispatch(afficheActions.update(id, data)),
    addUpdateSuccessNotification: () =>
      dispatch(
        addNotification({
          status: 'success',
          message: <FormattedMessage {...messages.updateSuccessNotification} />,
        }),
      ),
    addUpdateFailNotification: () =>
      dispatch(
        addNotification({
          status: 'error',
          message: <FormattedMessage {...messages.updateFailNotification} />,
        }),
      ),
  }),
)(AfficheUIConfigForm);
