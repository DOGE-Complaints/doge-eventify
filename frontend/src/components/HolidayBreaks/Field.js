import PropTypes from 'prop-types';
import React from 'react';
import { FormattedMessage } from 'react-intl';
import moment from 'moment';
import _ from 'lodash';

import Translate from 'containers/Translate';
import FormControl from 'components/FormControl';
import Select from 'components/Select';
import Icon from 'components/Icon';
import { actionsMessages } from 'commonMessages';
import styles from './styles.scss';

const propTypes = {
  onAdd: PropTypes.func.isRequired,
  onRemove: PropTypes.func.isRequired,
  onAddNew: PropTypes.func.isRequired,
  onOptionRemove: PropTypes.func.isRequired,
  onOptionEdit: PropTypes.func.isRequired,
  options: PropTypes.oneOfType([
    PropTypes.arrayOf(PropTypes.object),
    PropTypes.object,
  ]).isRequired,
  value: PropTypes.oneOfType([
    PropTypes.arrayOf(PropTypes.object),
    PropTypes.object,
  ]),
};

const defaultProps = {
  value: [],
};

class HolidayBreaks extends React.Component {
  constructor(props) {
    super(props);

    this.optionButtonProps = {
      render: () => <FormattedMessage {...actionsMessages.addNew} />,
      onSelect: this.props.onAddNew,
    };
  }

  onChange = v => {
    if (v || !v.isButton) this.props.onAdd(v);
  };

  onRemove = e => {
    e.preventDefault();
    const index = e.target.value || e.currentTarget.value;
    this.props.onRemove(index);
  };

  onEdit = e => {
    this.props.onOptionEdit({ id: parseInt(e.currentTarget.value, 10) });
  };

  render() {
    const {
      value,
      options,
      onOptionRemove,
      onOptionEdit,
      holidayBreaks,
      disabled,
    } = this.props;
    return (
      <FormControl>
        <Select
          name="holidayBreaksSelect"
          options={options}
          onChange={this.onChange}
          optionButton={this.optionButtonProps}
          optionWithControls
          onOptionRemove={onOptionRemove}
          onOptionEdit={onOptionEdit}
          valueKey="id"
          disabled={disabled}
        />

        <div styleName="selected-list">
          {value.map((member, index) => {
            const holidayBreak = _.get(holidayBreaks, member.id);
            const title = _.get(holidayBreak, 'title');
            const from = moment(_.get(holidayBreak, ['dates', 'from']));
            const to = moment(_.get(holidayBreak, ['dates', 'to']));
            const dateRange = `${from.format('DD/MM/YYYY')} – ${to.format(
              'DD/MM/YYYY',
            )}`;
            return (
              <div key={member.id} styleName="selected-list_row">
                <div styleName="selected-list_row_title">
                  {dateRange}
                  {_.isObject(title) && (
                    <span>
                      &nbsp;<Translate value={title} />
                    </span>
                  )}
                </div>
                <div styleName="selected-list_row_controls">
                  <button
                    type="button"
                    styleName="remove-button"
                    value={index}
                    onClick={this.onRemove}
                    disabled={disabled}
                  >
                    <Icon
                      source="fa"
                      name="trash-alt"
                      fontSize="inherit"
                      containerClassName={styles['remove-button_icon']}
                    />
                  </button>

                  <button
                    type="button"
                    styleName="edit-button"
                    value={member.id}
                    onClick={this.onEdit}
                    disabled={disabled}
                  >
                    <Icon
                      source="fa"
                      name="pencil-alt"
                      fontSize="inherit"
                      containerClassName={styles['edit-button_icon']}
                    />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </FormControl>
    );
  }
}

HolidayBreaks.propTypes = propTypes;
HolidayBreaks.defaultProps = defaultProps;

export default HolidayBreaks;
