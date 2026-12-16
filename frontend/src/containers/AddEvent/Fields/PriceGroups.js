import React from 'react';
import PropTypes from 'prop-types';
import { FormattedMessage } from 'react-intl';
import { Field, FieldArray, arrayPush } from 'redux-form';
import { connect } from 'react-redux';
import _ from 'lodash';

import Icon from 'components/Icon';
import FieldError from 'components/FieldError';
import PriceCategorySelect from 'containers/PriceCategorySelect';
import renderInputText from 'components/InputText/render';
import InputText from 'components/InputText';
import Button from 'components/Button';
import renderSelect from 'components/Select/render';
import Select from 'components/Select';
import { Row, Col } from 'components/Grid';
import FormControl from 'components/FormControl';
import currency from 'constants/currency';
import { PricePerEnum } from 'core/evt-enums';
import { actionsMessages } from 'commonMessages';
import messages from '../messages';
import { FORM_NAME } from '../constants';

const currencyOptions = currency
  .all()
  .map(o => ({ label: o.code, value: o.code }));
const pricePerOptions = PricePerEnum.enumValues.map(e => ({
  label: <FormattedMessage {...e.translate} />,
  value: e.name,
}));

const propTypes = {
  pushGroup: PropTypes.func.isRequired,

  disabled: PropTypes.bool,
};
const defaultProps = {
  groupsCount: 0,
  disabled: false,
};

function renderPriceCategorySelect({ input, meta, disabled, ...rest }) {
  return (
    <PriceCategorySelect
      {...input}
      {...rest}
      onChange={(val = null) => input.onChange(val)}
      onBlur={() => input.onBlur(input.value)}
      highlight={false}
      disabled={disabled}
      meta={meta}
      simpleValue
    />
  );
}

function renderPriceGroupMember(member, index, fields, disabled) {
  const onDelete = () => {
    if (!disabled) {
      fields.remove(index);
    }
  };
  return (
    <FormControl key={member}>
      <Row middle="xs">
        <Col xs={3}>
          <Field
            name={`${member}.priceCategoryId`}
            component={renderPriceCategorySelect}
            highlight={false}
            searchable={false}
            disabled={disabled}
            simpleValue
          />
        </Col>
        <Col xs={2}>
          <Field
            name={`${member}.amount`}
            alignValue="right"
            component={renderInputText}
            disabled={disabled}
          />
        </Col>
        <Col xs={2}>
          <Field
            name={`${member}.currencyIso`}
            options={currencyOptions}
            highlight={false}
            searchable={false}
            component={renderSelect}
            disabled={disabled}
            simpleValue
          />
        </Col>
        <Col xs={3}>
          <Field
            name={`${member}.per`}
            options={pricePerOptions}
            highlight={false}
            searchable={false}
            component={renderSelect}
            disabled={disabled}
            simpleValue
          />
        </Col>
        <Col xs={2}>
          <Icon
            name="trash-alt"
            source="fa"
            onClick={onDelete}
            color="green"
            disabled={disabled}
            wide
            button
          />
        </Col>
      </Row>
    </FormControl>
  );
}

function renderPriceGroups({ fields, disabled }) {
  return (
    <div>
      {fields.map((m, i, f) => renderPriceGroupMember(m, i, f, disabled))}
    </div>
  );
}

class PriceGroups extends React.Component {
  constructor(props) {
    super(props);

    this.state = {
      newGroup: {
        priceCategoryId: null,
        amount: '',
        currencyIso: null,
        per: null,
      },
      newGroupMeta: {
        priceCategoryId: {
          touched: false,
          invalid: false,
        },
        amount: {
          touched: false,
          invalid: true,
        },
        currencyIso: {
          touched: false,
          invalid: true,
        },
        per: {
          touched: false,
          invalid: true,
        },
      },
    };
  }

  onClickAdd = () => {
    const { pushGroup } = this.props;
    const { newGroup, newGroupMeta } = this.state;
    const hasErrors = _.some(newGroupMeta, ['invalid', true]);

    if (hasErrors) {
      this.touchAllNewGroupFields();
    } else {
      pushGroup(newGroup);
      this.resetNewGroupState();
    }
  };

  resetNewGroupState = () => {
    this.setState({
      newGroup: {
        priceCategoryId: null,
        amount: '',
        currencyIso: null,
        per: null,
      },
      newGroupMeta: {
        priceCategoryId: {
          touched: false,
          invalid: false,
        },
        amount: {
          touched: false,
          invalid: true,
        },
        currencyIso: {
          touched: false,
          invalid: true,
        },
        per: {
          touched: false,
          invalid: true,
        },
      },
    });
  };

  touchAllNewGroupFields = () => {
    this.setState(prevState => {
      const { newGroupMeta } = prevState;

      return {
        newGroupMeta: _.merge(newGroupMeta, {
          priceCategoryId: { touched: true },
          amount: { touched: true },
          currencyIso: { touched: true },
          per: { touched: true },
        }),
      };
    });
  };

  makeOnChangeNewGroupField = name => e => {
    const value = _.has(e, 'target.value') ? e.target.value : e;
    const invalid = name === 'priceCategoryId' ? false : !value;

    this.setState(prevState => {
      const { newGroup, newGroupMeta } = prevState;
      const nextNewGroup = _.set(newGroup, [name], value);
      const nextNewGroupMeta = _.set(newGroupMeta, [name, 'invalid'], invalid);

      return {
        newGroup: nextNewGroup,
        newGroupMeta: nextNewGroupMeta,
      };
    });
  };

  makeOnBlurNewGroupField = name => () => {
    this.setState(prevState => {
      const { newGroupMeta } = prevState;
      const nextNewGroupMeta = _.set(newGroupMeta, [name, 'touched'], true);

      return {
        newGroupMeta: nextNewGroupMeta,
      };
    });
  };

  renderControl = () => {
    const { disabled } = this.props;
    const { newGroup, newGroupMeta } = this.state;

    return (
      <Row bottom="xs">
        <Col xs={3}>
          <FormControl labelIntlMessage={messages.priceCategoryLabel} withStar>
            <PriceCategorySelect
              name="priceCategoryId"
              value={_.get(newGroup, 'priceCategoryId')}
              onChange={this.makeOnChangeNewGroupField('priceCategoryId')}
              onBlur={this.makeOnBlurNewGroupField('priceCategoryId')}
              highlight={false}
              disabled={disabled}
              meta={_.get(newGroupMeta, 'priceCategoryId')}
              simpleValue
            />
          </FormControl>
        </Col>
        <Col xs={2}>
          <FormControl labelIntlMessage={messages.priceLabel}>
            <InputText
              name="amount"
              value={_.get(newGroup, 'amount')}
              onChange={this.makeOnChangeNewGroupField('amount')}
              onBlur={this.makeOnBlurNewGroupField('amount')}
              invalid={
                _.get(newGroupMeta, 'amount.invalid') &&
                _.get(newGroupMeta, 'amount.touched')
              }
              error={_.get(newGroupMeta, 'amount.invalid')}
              disabled={disabled}
              alignValue="right"
            />
          </FormControl>
        </Col>
        <Col xs={2}>
          <FormControl labelIntlMessage={messages.currencyLabel}>
            <Select
              name="currencyIso"
              value={_.get(newGroup, 'currencyIso')}
              onChange={this.makeOnChangeNewGroupField('currencyIso')}
              onBlur={this.makeOnBlurNewGroupField('currencyIso')}
              invalid={
                _.get(newGroupMeta, 'currencyIso.invalid') &&
                _.get(newGroupMeta, 'currencyIso.touched')
              }
              error={_.get(newGroupMeta, 'currencyIso.invalid')}
              options={currencyOptions}
              disabled={disabled}
              highlight={false}
              searchable={false}
              simpleValue
            />
          </FormControl>
        </Col>
        <Col xs={3}>
          <FormControl labelIntlMessage={messages.pricePerLabel}>
            <Select
              name="per"
              options={pricePerOptions}
              value={_.get(newGroup, 'per')}
              onChange={this.makeOnChangeNewGroupField('per')}
              onBlur={this.makeOnBlurNewGroupField('per')}
              invalid={
                _.get(newGroupMeta, 'per.invalid') &&
                _.get(newGroupMeta, 'per.touched')
              }
              error={_.get(newGroupMeta, 'per.invalid')}
              disabled={disabled}
              highlight={false}
              searchable={false}
              simpleValue
            />
          </FormControl>
        </Col>
        <Col xs={2}>
          <FormControl>
            <Button
              type="success"
              onClick={this.onClickAdd}
              disabled={disabled}
              wide
            >
              <FormattedMessage {...actionsMessages.addText} />
            </Button>
          </FormControl>
        </Col>
      </Row>
    );
  };

  render() {
    const { disabled } = this.props;

    return (
      <div data-form-control>
        {this.renderControl()}

        <FieldArray
          name="priceGroups"
          disabled={disabled}
          component={renderPriceGroups}
        />

        <Field
          name="priceGroups"
          component={({ meta }) => {
            const { submitFailed, invalid, error } = meta;
            const showError =
              submitFailed && invalid && React.isValidElement(error);
            return showError ? (
              <div style={{ marginTop: -10, paddingBottom: 16 }}>
                <FieldError>{error}</FieldError>
              </div>
            ) : null;
          }}
        />
      </div>
    );
  }
}

PriceGroups.propTypes = propTypes;
PriceGroups.defaultProps = defaultProps;

export default connect(null, dispatch => ({
  pushGroup(data) {
    return dispatch(arrayPush(FORM_NAME, 'priceGroups', data));
  },
}))(PriceGroups);
