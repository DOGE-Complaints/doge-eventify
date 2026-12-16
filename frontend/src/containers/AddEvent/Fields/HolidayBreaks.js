import PropTypes from 'prop-types';
import React from 'react';
import { connect } from 'react-redux';
import { injectIntl, intlShape } from 'react-intl';
import { FieldArray, arrayRemoveAll } from 'redux-form';

import Collapse from 'components/Collapse';
import Checkbox from 'components/Checkbox';
import HolidayBreaksContainer from 'containers/HolidayBreaksContainer';
import { FORM_NAME } from '../constants';
import messages from '../messages';

const spacer = <div style={{ paddingTop: 4 }} />;

function renderHolidayBreaks({ fields, disabled }) {
  return (
    <HolidayBreaksContainer
      onAdd={fields.push}
      onRemove={fields.remove}
      value={fields.getAll()}
      disabled={disabled}
    />
  );
}

renderHolidayBreaks.propTypes = { fields: PropTypes.object.isRequired };

class HolidayBreaks extends React.Component {
  constructor(props) {
    super(props);

    this.state = {
      showHolidayBreaks: this.props.showHolidayBreaks,
    };
  }

  handleChangeCheckbox = e => {
    const { clearHolidayBreaks } = this.props;
    const checked = e.target.checked;

    if (!checked) clearHolidayBreaks();

    this.setState({
      showHolidayBreaks: checked,
    });
  };

  render() {
    const { disabled } = this.props;
    const { showHolidayBreaks } = this.state;
    return (
      <div>
        <Checkbox
          name="showHolidayBreaks"
          label={this.props.intl.formatMessage(
            messages.holidaysBreaksCheckboxLabel,
          )}
          checked={showHolidayBreaks}
          onChange={this.handleChangeCheckbox}
          disabled={disabled}
        />

        <Collapse
          isOpened={showHolidayBreaks}
          forceInitialAnimation={!this.props.showHolidayBreaks}
          hasNestedCollapse
        >
          {spacer}
          <FieldArray
            name="holidayBreaks"
            component={renderHolidayBreaks}
            disabled={disabled}
          />
        </Collapse>
      </div>
    );
  }
}

HolidayBreaks.propTypes = {
  clearHolidayBreaks: PropTypes.func.isRequired,
  intl: intlShape.isRequired,

  showHolidayBreaks: PropTypes.bool,
};

HolidayBreaks.defaultProps = {
  showHolidayBreaks: false,
};

function mapDispatchToProps(dispatch) {
  return {
    clearHolidayBreaks: () =>
      dispatch(arrayRemoveAll(FORM_NAME, 'holidayBreaks')),
  };
}

export default connect(null, mapDispatchToProps)(injectIntl(HolidayBreaks));
