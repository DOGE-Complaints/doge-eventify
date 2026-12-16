/**
 *
 * HolidayBreakForm
 */

import PropTypes from 'prop-types';

import React from 'react';
import { injectIntl, intlShape } from 'react-intl';
import { createSelector } from 'reselect';
import { connect } from 'react-redux';
import { get, has, xorBy } from 'lodash';
import moment from 'moment';

import { holidayBreakActions } from 'services/api/actions';
import {
  makeSelectHolidayBreaks,
  makeSelectActiveOrganiserId,
} from 'services/api/selectors';
import { formatDate } from 'services/api/formatters';
import Modal from 'components/Modal';
import {
  HolidayBreaksSelect,
  AddHolidayBreakForm,
} from 'components/HolidayBreaks';
import { makeSelectLocale } from 'services/intl';
import { makeSelectActiveLang } from 'containers/ContentEditLangs/selectors';
import messages from './messages';

const propTypes = {
  intl: intlShape.isRequired,
  createHolidayBreak: PropTypes.func.isRequired,
  loadHolidayBreaks: PropTypes.func.isRequired,
  updateHolidayBreak: PropTypes.func.isRequired,
  deleteHolidayBreak: PropTypes.func.isRequired,
  locale: PropTypes.string.isRequired,

  holidayBreaks: PropTypes.object,
  options: PropTypes.array,
  activeOrganiserId: PropTypes.oneOfType([PropTypes.number, PropTypes.string]),
  activeLang: PropTypes.string,
};

const defaultProps = {
  holidayBreaks: {},
  options: [],
  value: [],
  activeLang: null,
};

class HolidayBreaksContainer extends React.PureComponent {
  constructor(props) {
    super(props);

    this.state = {
      modalOpen: false,
    };
  }

  UNSAFE_componentWillMount() {
    this.props.loadHolidayBreaks();
  }

  UNSAFE_componentWillReceiveProps(nextProps) {
    if (nextProps.activeOrganiserId !== this.props.activeOrganiserId) {
      this.props.loadHolidayBreaks();
    }
  }

  onOptionRemove = option => {
    this.props.deleteHolidayBreak(option.id);
  };

  onOptionEdit = option => {
    const holidayBreakId = option.id;
    this.setState({
      modalOpen: true,
      holidayBreakId,
    });
  };

  resetState = () => {
    this.setState({
      modalOpen: false,
      holidayBreakId: null,
    });
  };

  openModal = () => {
    this.setState({
      modalOpen: true,
      holidayBreakId: null,
    });
  };

  closeModal = () => {
    this.setState({
      modalOpen: false,
    });
  };

  handleSubmit = values => {
    const { createHolidayBreak, updateHolidayBreak } = this.props;
    const { holidayBreakId } = this.state;
    const reqData = {
      title: values.title,
      fromDate: formatDate(values.dates.from),
      toDate: formatDate(values.dates.to),
    };
    return holidayBreakId
      ? updateHolidayBreak(holidayBreakId, reqData)
      : createHolidayBreak(reqData);
  };

  handleSubmitSuccess = (resp, dispatch, form) => {
    if (!this.state.holidayBreakId) {
      const newBreakId = get(resp, ['payload', 'result']);
      this.props.onAdd(this.props.options.find(o => o.id === newBreakId));
    }
    this.resetState();
    form.reset();
  };

  render() {
    const {
      onAdd,
      onRemove,
      options,
      value,
      selectValue,
      holidayBreaks,
      locale,
      activeLang,
      disabled,
    } = this.props;

    const selectProps = {
      onAddNew: this.openModal,
      onAdd,
      onRemove,
      options: xorBy(options, selectValue, 'id'),
      value: selectValue,
      onOptionRemove: this.onOptionRemove,
      onOptionEdit: this.onOptionEdit,
      valueKey: 'id',
      disabled,
      holidayBreaks,
    };

    const { holidayBreakId } = this.state;
    let initialValues = {};
    if (holidayBreakId) {
      initialValues = holidayBreaks[holidayBreakId];
    }

    return (
      <div>
        <HolidayBreaksSelect {...selectProps} />
        <Modal
          title={this.props.intl.formatMessage(messages.editFormModalTitle)}
          hideModal={this.closeModal}
          show={this.state.modalOpen}
          size="medium"
        >
          <AddHolidayBreakForm
            locale={locale}
            activeLang={activeLang}
            initialValues={initialValues}
            onSubmit={this.handleSubmit}
            onSubmitSuccess={this.handleSubmitSuccess}
            onRequestCancel={this.closeModal}
            enableReinitialize
          />
        </Modal>
      </div>
    );
  }
}

HolidayBreaksContainer.propTypes = propTypes;
HolidayBreaksContainer.defaultProps = defaultProps;

const optionsSelector = createSelector(
  makeSelectHolidayBreaks(),
  makeSelectLocale(),
  (holidayBreaks, locale) =>
    Object.keys(holidayBreaks).map(key => {
      const holidayBreak = holidayBreaks[key];
      const title = has(holidayBreak, 'title') ? holidayBreak.title : '';
      const translateLang = has(title, locale) ? locale : Object.keys(title)[0];
      const titleStr = has(title, translateLang)
        ? `: ${title[translateLang]}`
        : '';
      const from = moment(get(holidayBreak, ['dates', 'from']));
      const to = moment(get(holidayBreak, ['dates', 'to']));
      const label = `${from.format('DD/MM/YYYY')} – ${to.format('DD/MM/YYYY')}${
        titleStr
      }`;
      return {
        label,
        id: holidayBreak.id,
      };
    }),
);

const valueSelector = createSelector(
  optionsSelector,
  (state, props) => props.value,
  (options, value) =>
    value.map(v => {
      if (!has(v, 'id')) {
        return options.find(o => o.id === v);
      }
      return v;
    }),
);

function mapStateToProps(state, props) {
  return {
    holidayBreaks: makeSelectHolidayBreaks()(state),
    options: optionsSelector(state, props),
    locale: makeSelectLocale()(state),
    activeLang: makeSelectActiveLang()(state),
    selectValue: valueSelector(state, props),
    activeOrganiserId: makeSelectActiveOrganiserId()(state),
  };
}

function mapDispatchToProps(dispatch) {
  return {
    createHolidayBreak: values => dispatch(holidayBreakActions.create(values)),
    loadHolidayBreaks: () => dispatch(holidayBreakActions.load()),
    updateHolidayBreak: (id, values) =>
      dispatch(holidayBreakActions.update(id, values)),
    deleteHolidayBreak: id => dispatch(holidayBreakActions.delete(id)),
  };
}

export default connect(mapStateToProps, mapDispatchToProps)(
  injectIntl(HolidayBreaksContainer),
);
