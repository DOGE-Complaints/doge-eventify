/**
 * SelectEventsDialog
 */

import PropTypes from 'prop-types';
import React from 'react';
import { FormattedMessage } from 'react-intl';
import { reduxForm } from 'redux-form';
import _ from 'lodash';

import { withTranslate } from 'containers/Translate';
import Form from 'components/Form';
import { actionsMessages, words } from 'commonMessages';
import ModalDialog from 'components/ModalDialog';
import { Row, Col } from 'components/Grid';
import Button from 'components/Button';
import ListItem from './ListItem';
import Search from './Search';
import messages from './messages';
import './styles.scss';

const propTypes = {
  hideModal: PropTypes.func.isRequired,
  onSave: PropTypes.func.isRequired,
  translate: PropTypes.func.isRequired,

  events: PropTypes.array,
  selectedIds: PropTypes.arrayOf(PropTypes.number),
  style: PropTypes.object,
  className: PropTypes.string,
};

const defaultProps = {
  events: [],
  selectedIds: [],
  style: null,
  className: null,
};

const SelectEventsDialogForm = reduxForm({
  form: 'selectEventsDialog',
})(Form);

class SelectEventsDialog extends React.PureComponent {
  constructor(props) {
    super(props);

    this.state = {
      events: [],
      checkedEventsId: [],
    };
  }

  UNSAFE_componentWillMount() {
    this.setState({
      events: this.props.events,
      checkedEventsId: this.props.selectedIds,
    });
  }

  handleSearchChange = ({ search }) => {
    const { events } = this.props;
    const { translate } = this.props;
    const searchString = search || '';

    const updatedEvents = events.filter(
      event =>
        translate(event.title)
          .toLowerCase()
          .search(searchString.toLowerCase()) !== -1,
    );

    this.setState({
      events: updatedEvents,
    });
  };

  handleEventClick = id => {
    const alreadyChecked = _.includes(this.state.checkedEventsId, id);
    const checkedEventsId = alreadyChecked
      ? _.without(this.state.checkedEventsId, id)
      : _.concat(this.state.checkedEventsId, id);

    this.setState({
      checkedEventsId,
    });
  };

  handleSave = () => {
    this.props.onSave(this.state.checkedEventsId);
    this.props.hideModal();
  };

  renderEventsList = () => {
    const { events, checkedEventsId } = this.state;
    return (
      <div styleName="list">
        {events.map(event => {
          const checked = _.includes(checkedEventsId, event.id);
          return (
            <ListItem
              key={event.id}
              event={event}
              onClick={this.handleEventClick}
              checked={checked}
            />
          );
        })}
      </div>
    );
  };

  render() {
    const { hideModal, style, className } = this.props;
    const checkedNumber = String(this.state.checkedEventsId.length);

    return (
      <ModalDialog
        size="medium"
        titleIntl={messages.header}
        className={className}
        style={style}
        hideModal={hideModal}
      >
        <SelectEventsDialogForm
          onChange={this.handleSearchChange}
          onUpdate={this.handleSearchChange}
        >
          <Search name="search" placeholderIntl={words.search} />
        </SelectEventsDialogForm>

        {this.renderEventsList()}

        <Row end="xs">
          <Col styleName="selected-events-col" auto>
            <b>
              <FormattedMessage
                {...messages.selectedEventsIfMany}
                values={{ number: checkedNumber }}
              />
            </b>
          </Col>
          <Col auto>
            <Button type="success" onClick={this.handleSave} size="medium">
              <FormattedMessage {...actionsMessages.saveText} />
            </Button>
          </Col>
          <Col auto>
            <Button type="info" onClick={hideModal} size="medium">
              <FormattedMessage {...actionsMessages.cancelText} />
            </Button>
          </Col>
        </Row>
      </ModalDialog>
    );
  }
}

SelectEventsDialog.propTypes = propTypes;
SelectEventsDialog.defaultProps = defaultProps;

export default withTranslate(SelectEventsDialog);
