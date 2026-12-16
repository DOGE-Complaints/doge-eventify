/**
 *
 * OrganiserSelect
 */

import PropTypes from 'prop-types';

import React from 'react';
import { connect } from 'react-redux';
import { FormattedMessage, FormattedHTMLMessage } from 'react-intl';
import { createSelector, createStructuredSelector } from 'reselect';
import _ from 'lodash';

import logger from 'core/logger';
import EvtConfig from 'core/evt-config';
import { ReviewStatusEnum } from 'core/evt-enums';
import Button from 'components/Button';
import { Row, Col } from 'components/Grid';
import ModalDialog from 'components/ModalDialog';
import {
  organiserActions,
  changeActiveOrganiserId,
  loadUserOrganisers,
} from 'services/api/actions';
import {
  makeSelectUserOrganisers,
  makeSelectUserLanguages,
} from 'services/api/selectors';
import { makeSelectLocale } from 'services/intl';
import { actions as modalActions } from 'containers/ModalProvider';
import { actionsMessages } from 'commonMessages';
import ManageOrganisersForm from './Form';
import messages from './messages';
import './styles.scss';

const propTypes = {
  onChangeActiveOrganiserId: PropTypes.func.isRequired,
  createOrganiser: PropTypes.func.isRequired,
  updateOrganiser: PropTypes.func.isRequired,
  deleteOrganiser: PropTypes.func.isRequired,
  loadOrganisers: PropTypes.func.isRequired,
  loadOrganiserEventCount: PropTypes.func.isRequired,
  hideModal: PropTypes.func.isRequired,
  showModal: PropTypes.func.isRequired,

  organisersArr: PropTypes.arrayOf(PropTypes.object),
  locale: PropTypes.string,
  userLanguages: PropTypes.arrayOf(PropTypes.string),
};

const defaultProps = {
  organisersArr: [],
  locale: 'en',
  userLanguages: [EvtConfig.intl.defaultLocale],
};

export class ModalForm extends React.PureComponent {
  UNSAFE_componentWillMount() {
    this.props.loadOrganisers();
  }

  handleSubmitForm = values => {
    const { createOrganiser } = this.props;
    return createOrganiser(values.title).then(resp => {
      this.setState({
        lastCreatedOrg: _.get(resp, ['payload', 'result']),
      });
    });
  };

  createOrganiser = title => {
    if (title) {
      const { locale } = this.props;
      this.props.createOrganiser({ [locale]: title }).then(action => {
        if (_.has(action, ['payload', 'result'])) {
          this.props.onChangeActiveOrganiserId(action.payload.result);
          if (document.activeElement) {
            document.activeElement.blur();
          }
        }
      });
    }
  };

  deleteOrganiser = id => {
    this.props.loadOrganiserEventCount(id).then(({ payload, error }) => {
      if (error) {
        logger.error(error);
      } else {
        this.showDeleteOrganiserDialog(id, payload);
      }
    });
  };

  showDeleteOrganiserDialog = (id, eventsCount) => {
    const { deleteOrganiser, showModal, organisersArr } = this.props;
    const totalEvents = _.get(eventsCount, 'totalEvents');
    const publicEvents = _.get(eventsCount, 'publicEvents');
    const organiser = _.find(organisersArr, { id: parseInt(id, 10) });
    const { alias, status, published } = organiser;
    const publishedAndApproved =
      published && status === ReviewStatusEnum.APPROVED.name;
    const profileLink =
      alias && publishedAndApproved
        ? `${EvtConfig.stage.origin}/${alias}`
        : null;
    const eventsLink = `${EvtConfig.stage.origin}/my-events/${id}`;

    showModal({
      titleIntl: messages.deleteOrganiserAccount,
      size: 'medium',
      children: ({ hideModal }) => {
        const onClickDelete = () => {
          deleteOrganiser(id).then(() => {
            this.props.onChangeActiveOrganiserId(null);
            hideModal();
          });
        };
        return (
          <div styleName="modal-content">
            <FormattedHTMLMessage {...messages.deleteOrganiserDialogText} />
            <ul>
              <li>
                <FormattedMessage {...messages.willDeletePermanently} />
              </li>
              <li>
                <FormattedHTMLMessage
                  {...messages.eventsLinked}
                  values={{
                    totalEvents,
                    publicEvents,
                    eventsLink,
                  }}
                />
              </li>
              {profileLink && (
                <li>
                  <FormattedHTMLMessage
                    {...messages.publicWebPage}
                    values={{ profileLink }}
                  />
                </li>
              )}
            </ul>

            <Row end="xs" style={{ marginTop: 16 }}>
              <Col xs={0}>
                <Button type="warning" onClick={onClickDelete}>
                  <FormattedMessage {...actionsMessages.pleaseDelete} />
                </Button>
              </Col>
              <Col xs={0}>
                <Button type="info" onClick={hideModal}>
                  <FormattedMessage {...actionsMessages.cancelText} />
                </Button>
              </Col>
            </Row>
          </div>
        );
      },
    });
  };

  render() {
    const {
      organisersArr,
      updateOrganiser,
      userLanguages,
      locale,
      hideModal,
      ...restProps
    } = this.props;
    const initialValues = _.keyBy(organisersArr, 'id');

    return (
      <ModalDialog
        {...restProps}
        titleIntl={messages.modalTitle}
        hideModal={hideModal}
        size="medium"
      >
        <ManageOrganisersForm
          locale={locale}
          userLanguages={userLanguages}
          organisers={organisersArr}
          initialValues={initialValues}
          updateOrganiser={updateOrganiser}
          deleteOrganiser={this.deleteOrganiser}
          onSubmit={this.handleSubmitForm}
          onSubmitSuccess={(result, dispatch, form) => form.reset}
          enableReinitialize
        />
        <Row end="xs" style={{ paddingTop: 16 }}>
          <Col xs={6} sm={2}>
            <Button type="info" onClick={this.props.hideModal} wide>
              <FormattedMessage {...actionsMessages.closeText} />
            </Button>
          </Col>
        </Row>
      </ModalDialog>
    );
  }
}

ModalForm.propTypes = propTypes;
ModalForm.defaultProps = defaultProps;

const organisersArrSelector = createSelector(
  makeSelectUserOrganisers(),
  organisers =>
    _.map(organisers, org => ({
      ...org,
      name: org.name ? org.name : `Unnamed organiser ${org.id}`,
    })),
);

const mapStateToProps = createStructuredSelector({
  organisers: makeSelectUserOrganisers(),
  organisersArr: organisersArrSelector,
  locale: makeSelectLocale(),
  userLanguages: makeSelectUserLanguages(),
});

function mapDispatchToProps(dispatch) {
  return {
    onChangeActiveOrganiserId: id => dispatch(changeActiveOrganiserId(id)),
    loadOrganisers: () => dispatch(loadUserOrganisers()),
    createOrganiser: title => dispatch(organiserActions.create({ title })),
    updateOrganiser: (id, value) =>
      dispatch(organiserActions.update(id, value)),
    deleteOrganiser: id => dispatch(organiserActions.delete(id)),
    loadOrganiserEventCount: id =>
      dispatch(organiserActions.loadEventsCount(id)),
    showModal: props => dispatch(modalActions.showModal(props)),
  };
}

export default connect(mapStateToProps, mapDispatchToProps)(ModalForm);
