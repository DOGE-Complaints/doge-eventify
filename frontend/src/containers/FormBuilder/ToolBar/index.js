import React from 'react';
import PropTypes from 'prop-types';
import { FormattedMessage } from 'react-intl';
import { connect } from 'react-redux';
import { Field, submit } from 'redux-form';
import { createSelector, createStructuredSelector } from 'reselect';
import styled from 'styled-components';
import _ from 'lodash';

import { words } from 'commonMessages';
import InputText from 'components/InputText/render';
import Textarea from 'components/Textarea/render';
import FormControl from 'components/FormControl';
import Checkbox from 'components/Checkbox/render';
import Select from 'components/Select/render';
import Icon from 'components/Icon';

import { fieldShape } from '../constants';
import messages from '../messages';
import FormBuilderToolbarForm, { formName } from './Form';

const propTypes = {
  onSave: PropTypes.func.isRequired,

  field: fieldShape,
  initialValues: PropTypes.object,
};
const defaultProps = {
  field: null,
  initialValues: {},
};

const Container = styled.div`
  position: relative;
  min-height: 320px;
  padding: 16px 12px;
  border-radius: 2px;
  box-shadow: 0 0 4px 0 rgba(0, 0, 0, 0.16);
  background-color: #ffffff;
  border: solid 1px #e5e5e5;
`;

const SelectboxOption = styled.span`
  display: inline-flex;
  flex-flow: row nowrap;
  align-items: center;

  > span:first-child {
    width: 28px;
    text-align: left;
    justify-content: flex-start;
  }
`;

const fieldTypeIconMap = {
  text: 'ft-text',
  textarea: 'ft-textarea',
  email: 'ft-email',
  number: 'ft-number',
};

class FormBuilderToolbar extends React.Component {
  constructor(props) {
    super(props);

    this.handleChange = _.debounce(this.handleChange, 400);
  }

  handleSubmit = values => {
    return this.props.onSave(values);
  };

  handleSubmitSuccess = () => {};

  handleSubmitFail = () => {};

  handleChange = (values, dispatch, form, prevValues) => {
    if (values.id !== prevValues.id) return;
    if (_.isEqual(this.props.field, values)) return;

    // Autosave if no errors
    const errors = form.validate(values);
    if (_.isEmpty(errors)) {
      this.props.onSave(values);
    }
  };

  renderTitleField = () => {
    return (
      <FormControl labelIntlMessage={words.title} withStar>
        <Field
          name="title"
          component={InputText}
          onBlur={this.handleBlurField}
        />
      </FormControl>
    );
  };

  renderDescriptionField() {
    return (
      <FormControl labelIntlMessage={words.description}>
        <Field
          type="text"
          name="description"
          component={Textarea}
          minRows={2}
          maxRows={6}
        />
      </FormControl>
    );
  }

  renderRequiredCheckboxField() {
    return (
      <FormControl>
        <Field
          name="required"
          component={Checkbox}
          labelIntl={messages.fieldRequiredCheckboxLabel}
        />
      </FormControl>
    );
  }

  renderIfTypeSelected(render) {
    return (
      <Field
        name="type"
        component={({ input }) => {
          const typeSelected = !_.isEmpty(input.value);
          return typeSelected ? render() : null;
        }}
      />
    );
  }

  selectboxOptionRender = ({ label, value }) => {
    const iconName = fieldTypeIconMap[value];

    if (iconName) {
      return (
        <SelectboxOption>
          <Icon name={iconName} color="gray" fontSize="16px" />
          {label}
        </SelectboxOption>
      );
    }

    return label;
  };

  render() {
    const { field, initialValues } = this.props;
    return (
      <Container>
        <FormBuilderToolbarForm
          initialValues={initialValues}
          onSubmit={this.handleSubmit}
          onSubmitSuccess={this.handleSubmitSuccess}
          onSubmitFail={this.handleSubmitFail}
          onChange={this.handleChange}
        >
          <FormControl labelIntlMessage={messages.fieldTypeLabel} withStar>
            <Field
              name="type"
              type="select"
              component={Select}
              options={[
                { value: 'text', label: 'Text' },
                { value: 'textarea', label: 'Text area' },
                { value: 'email', label: 'E-mail' },
                { value: 'number', label: 'Number' },
              ]}
              placeholder={
                <FormattedMessage {...messages.fieldTypeSelectboxHint} />
              }
              optionRenderer={this.selectboxOptionRender}
              valueRenderer={this.selectboxOptionRender}
              searchable={false}
              disabled={_.isNil(field)}
              highlight={false}
              simpleValue
            />
          </FormControl>

          {this.renderIfTypeSelected(this.renderTitleField)}
          {this.renderIfTypeSelected(this.renderDescriptionField)}
          {this.renderIfTypeSelected(this.renderRequiredCheckboxField)}
        </FormBuilderToolbarForm>
      </Container>
    );
  }
}

FormBuilderToolbar.propTypes = propTypes;
FormBuilderToolbar.defaultProps = defaultProps;

const fieldSelector = (state, props) => props.field || {};
const initialValuesSelector = createSelector(fieldSelector, field => ({
  ...field,
  id: _.get(field, 'id') || 'new',
  type: _.get(field, 'type') || null,
  title: _.get(field, 'title') || '',
  description: _.get(field, 'description') || '',
}));

export default connect(
  createStructuredSelector({
    initialValues: initialValuesSelector,
  }),
  dispatch => ({
    submitForm: () => dispatch(submit(formName)),
  }),
)(FormBuilderToolbar);
