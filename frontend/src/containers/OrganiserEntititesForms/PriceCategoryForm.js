/**
 *
 * OrganiserPriceCategoryForm
 */

import PropTypes from 'prop-types';

import React from 'react';
import { connect } from 'react-redux';
import { FormattedMessage } from 'react-intl';
import { Field, reduxForm } from 'redux-form';
import shortId from 'shortid';
import _ from 'lodash';

import { Row, Col } from 'components/Grid';
import Button from 'components/Button';
import Form from 'components/Form';
import FormError from 'components/FormError';
import FormControl from 'components/FormControl';
import renderInputText from 'components/InputText/render';
import renderSelect from 'components/Select/render';
import SwitchLanguageBadge from 'components/SwitchLanguageBadge';
import { AgeCategoryEnum } from 'core/evt-enums';
import { makeSelectAllPriceCategories } from 'services/api/selectors';
import { priceCategoryActions } from 'services/api/actions';
import { actionsMessages, words, phrases } from 'commonMessages';
import { required } from 'utils/validator';

const ageCategorySelectOptions = AgeCategoryEnum.enumValues.map(
  ageCategory => ({
    label: <FormattedMessage {...ageCategory.translate} />,
    value: ageCategory.name,
  }),
);
const ageNormalize = value => value.replace(/[^0-9.,]/g, '');
const parseSelectValue = (value = '') => `${value}`.split(',');
const formatSelectValue = (value = []) =>
  _.isArray(value) ? value.join(',') : '';

const propTypes = {
  handleSubmit: PropTypes.func.isRequired,
  onDelete: PropTypes.func.isRequired,
  onChangeActiveLang: PropTypes.func.isRequired,

  entityId: PropTypes.oneOfType([PropTypes.number, PropTypes.string]),
  onCancel: PropTypes.func,
  onDeleteSuccess: PropTypes.func,
  languages: PropTypes.arrayOf(PropTypes.string),
  activeLang: PropTypes.string,
  showSaveButton: PropTypes.bool,
  showDeleteButton: PropTypes.bool,
  showCancelButton: PropTypes.bool,
  errorMessage: PropTypes.string,
  submitting: PropTypes.bool,
};

const defaultProps = {
  entityId: null,
  onCancel: null,
  languages: [],
  activeLang: null,
  showSaveButton: true,
  showDeleteButton: true,
  showCancelButton: true,
  errorMessage: null,
  submitting: false,
  onDeleteSuccess: _.noop,
};

export class OrganiserPriceCategoryForm extends React.PureComponent {
  constructor(props) {
    super(props);

    this.formId = shortId.generate();
    this.nameFieldId = `${this.formId}-nameField`;
    this.ageCategoriesFieldId = `${this.formId}-ageCategoriesField`;
    this.minFieldId = `${this.formId}-minField`;
    this.maxFieldId = `${this.formId}-maxField`;
  }

  handleClickDelete = () => {
    const { onDelete, onDeleteSuccess, entityId } = this.props;
    return onDelete(entityId).then(() => {
      onDeleteSuccess();
    });
  };

  renderLanguageSwitcher = () => {
    const { languages, activeLang, onChangeActiveLang } = this.props;
    return (
      <SwitchLanguageBadge
        availableLangs={languages}
        activeLang={activeLang}
        onChange={onChangeActiveLang}
      />
    );
  };

  render() {
    const {
      handleSubmit,
      submitting,
      errorMessage,
      entityId,
      activeLang,
      languages,
      onCancel,
      showSaveButton,
      showDeleteButton,
      showCancelButton,
    } = this.props;
    const showButtons = showSaveButton || showDeleteButton || showCancelButton;
    const langsEmpty = languages.length === 0;

    return (
      <Form onSubmit={handleSubmit}>
        {errorMessage && <FormError>{errorMessage}</FormError>}

        <FormControl
          labelIntlMessage={words.name}
          renderSwitcher={this.renderLanguageSwitcher}
          labelFor={this.nameFieldId}
        >
          <Field
            id={this.nameFieldId}
            name={`title.${activeLang}`}
            type="text"
            disabled={langsEmpty}
            validate={required}
            component={renderInputText}
          />
        </FormControl>

        <FormControl
          labelIntlMessage={phrases.ageCategories}
          labelFor={this.ageCategoriesFieldId}
        >
          <Field
            id={this.ageCategoriesFieldId}
            name="ageCategories"
            type="select-multiple"
            options={ageCategorySelectOptions}
            component={renderSelect}
            highlight={false}
            parse={parseSelectValue}
            format={formatSelectValue}
            multi
          />
        </FormControl>

        <Row top="xs">
          <Col xs={1}>
            <FormControl
              labelIntlMessage={words.min}
              labelFor={this.minFieldId}
            >
              <Field
                id={this.minFieldId}
                name="ageFrom"
                type="text"
                normalize={ageNormalize}
                component={renderInputText}
                size="xs"
                alignValue="center"
              />
            </FormControl>
          </Col>
          <Col xs={1}>
            <FormControl
              labelIntlMessage={words.max}
              labelFor={this.maxFieldId}
            >
              <Field
                id={this.maxFieldId}
                name="ageTo"
                type="text"
                normalize={ageNormalize}
                component={renderInputText}
                size="xs"
                alignValue="center"
              />
            </FormControl>
          </Col>
        </Row>

        {showButtons && (
          <Row end="xs" style={{ marginTop: 16 }}>
            {showDeleteButton &&
              entityId && (
                <Col style={{ marginRight: 'auto' }} auto>
                  <Button
                    type="info"
                    onClick={this.handleClickDelete}
                    disabled={submitting}
                    size="medium"
                  >
                    <FormattedMessage {...actionsMessages.deleteText} />
                  </Button>
                </Col>
              )}

            {showSaveButton && (
              <Col auto>
                <Button
                  type="success"
                  onClick={handleSubmit}
                  disabled={submitting}
                  size="medium"
                >
                  <FormattedMessage {...actionsMessages.saveText} />
                </Button>
              </Col>
            )}

            {showCancelButton &&
              onCancel && (
                <Col auto>
                  <Button
                    type="info"
                    onClick={onCancel}
                    disabled={submitting}
                    size="medium"
                  >
                    <FormattedMessage {...actionsMessages.cancelText} />
                  </Button>
                </Col>
              )}
          </Row>
        )}
      </Form>
    );
  }
}

OrganiserPriceCategoryForm.propTypes = propTypes;
OrganiserPriceCategoryForm.defaultProps = defaultProps;

const EnhancedForm = reduxForm({
  form: 'priceCategory',
})(OrganiserPriceCategoryForm);

const entitiesSelector = makeSelectAllPriceCategories();

function mapStateToProps(state, props) {
  const { entityId } = props;
  let initialValues = props.initialValues;
  if (entityId && !props.initialValues) {
    initialValues = _.get(entitiesSelector(state), entityId);
  }
  return {
    initialValues,
  };
}

function mapDispatchToProps(dispatch) {
  return {
    onSubmit(values, d, props) {
      const { entityId } = props;
      if (entityId) {
        return dispatch(priceCategoryActions.update(entityId, values));
      }
      return dispatch(priceCategoryActions.create(values));
    },
    onDelete(entityId) {
      return dispatch(priceCategoryActions.delete(entityId));
    },
  };
}

export default connect(mapStateToProps, mapDispatchToProps)(EnhancedForm);
