import React from 'react';
import PropTypes from 'prop-types';
import { FormattedMessage, FormattedHTMLMessage } from 'react-intl';
import { connect } from 'react-redux';
import { createSelector, createStructuredSelector } from 'reselect';
import _ from 'lodash';
import cx from 'classnames';

import { actionsMessages } from 'commonMessages';
import { makeSelectUserOrganisers } from 'services/api/selectors';
import { messageShape } from 'core/evt-prop-types';
import Link from 'containers/Link';
import Select from 'components/Select';
import Translate from 'containers/Translate';
import { loadUserOrganisers } from 'services/api/actions';
import { createProfile } from '../messages';
import '../styles.scss';

const propTypes = {
  loadUserOrganisers: PropTypes.func.isRequired,
  onClose: PropTypes.func.isRequired,

  selectOptions: PropTypes.arrayOf(PropTypes.object),
  captionIntlMessage: messageShape,
  buttonIntlMessage: messageShape,
  placeholderIntlMessage: messageShape,
  linkTo: PropTypes.oneOf(['event', 'profile']),
};

const defaultProps = {
  selectOptions: [],
  buttonIntlMessage: createProfile.startEditingWebPage,
  captionIntlMessage: createProfile.organiserSelectboxCaption,
  placeholderIntlMessage: actionsMessages.chooseYourExistingAccount,
  linkTo: 'profile',
};

class SelectExistingProfile extends React.PureComponent {
  constructor(props) {
    super(props);

    this.state = {
      selectValue: null,
    };
  }

  UNSAFE_componentWillMount() {
    this.props.loadUserOrganisers();
  }

  handleSelectChange = selectValue => {
    this.setState({
      selectValue,
    });
  };

  /* eslint-disable consistent-return */
  handleLinkClick = e => {
    // prevent click if organiser not selected
    if (!this.state.selectValue) {
      e.preventDefault();
      e.stopPropagation();

      return false;
    }

    this.props.onClose();
  };
  /* eslint-enable consistent-return */

  render() {
    const {
      selectOptions,
      captionIntlMessage,
      buttonIntlMessage,
      placeholderIntlMessage,
      linkTo,
    } = this.props;
    const { selectValue } = this.state;
    const link =
      linkTo === 'event' ? '/add-event?organiser=' : '/edit-organiser/';
    const linkUrl = selectValue ? `${link}${selectValue}` : '#';
    const linkStyleName = cx('last-view-btn', {
      'disabled-link': !selectValue,
    });
    return (
      <div styleName="select-existing-org-form">
        <p styleName="highlight-bold">
          <FormattedHTMLMessage
            {...captionIntlMessage}
            values={{
              eventsCount: 15,
              pubEventsCount: 10,
            }}
          />
        </p>

        <Select
          styleName="existing-orgs-select"
          name="organiserProfile"
          value={selectValue}
          options={selectOptions}
          onChange={this.handleSelectChange}
          highlight={false}
          clearable={false}
          deleteRemoves={false}
          placeholder={<FormattedMessage {...placeholderIntlMessage} />}
          simpleValue
        />

        <div styleName="form-buttons">
          <div styleName="form-buttons__col">
            <Link
              buttonStyle="success"
              styleName={linkStyleName}
              to={linkUrl}
              onClick={this.handleLinkClick}
            >
              <FormattedMessage {...buttonIntlMessage} />
            </Link>
          </div>
        </div>
      </div>
    );
  }
}

SelectExistingProfile.propTypes = propTypes;
SelectExistingProfile.defaultProps = defaultProps;

const selectOptionsSelector = createSelector(
  makeSelectUserOrganisers(),
  (organisers = []) =>
    organisers.map(org => {
      const titleExist = _.isObject(org.title) && !_.isEmpty(org.title);
      const label = titleExist ? (
        <Translate value={org.title} />
      ) : (
        `Unnamed organiser ${org.id}`
      );
      return {
        label,
        value: org.id,
        data: org,
      };
    }),
);

const mapStateToProps = createStructuredSelector({
  selectOptions: selectOptionsSelector,
});

const mapDispatchToProps = dispatch => ({
  loadUserOrganisers: () => dispatch(loadUserOrganisers()),
});

export default connect(mapStateToProps, mapDispatchToProps)(
  SelectExistingProfile,
);
