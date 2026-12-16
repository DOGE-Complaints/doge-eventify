import React from 'react';
import PropTypes from 'prop-types';
import { Field } from 'redux-form';
import styled from 'styled-components';
import _ from 'lodash';
import shortid from 'shortid';
import { Grid } from 'components/Grid';
import InputText from 'components/InputText/render';
import FormControl from 'components/FormControl';

import Form from './components/Form';
import Header from './components/Header';
import FieldsList from './components/FieldsList';
import ToolBar from './ToolBar';
import { fieldShape, newFieldDefaults, mainMaxWidth } from './constants';
import messages from './messages';

const propTypes = {
  organiserId: PropTypes.number.isRequired,
  formId: PropTypes.oneOfType([PropTypes.number, PropTypes.string]).isRequired,

  form: PropTypes.shape({
    name: PropTypes.string,
    fields: PropTypes.arrayOf(fieldShape),
  }),
};
const defaultProps = {
  formId: null,
  form: {
    name: null,
    fields: [
      {
        id: 1,
        type: 'text',
        title: 'Test field',
        description: '',
      },
      {
        id: 2,
        type: 'textarea',
        title: 'Another field',
        description: '',
      },
    ],
  },
};

const Content = styled.div`
  display: flex;
  flex-flow: row nowrap;
`;
const Main = styled.div`
  max-width: ${mainMaxWidth}px;
  width: ${mainMaxWidth}px;
  flex: 1;
`;
const Sidebar = styled.div`
  flex: 1;
  max-width: calc(100% - ${mainMaxWidth}px);
  margin-left: 16px;
  margin-top: 24px;
`;

const insertBuffer = ({ buffer, fields, fieldsOrder }) => {
  const returnValue = {
    fields,
    fieldsOrder,
  };

  if (buffer.id === 'new') {
    // TODO: remove this validation
    if (!buffer.type || !buffer.title) return returnValue;

    const bufferId = `new-${shortid.generate()}`;
    returnValue.fields = [...fields, { ...buffer, id: bufferId }];
    returnValue.fieldsOrder = [
      ..._.without(fieldsOrder, 'new'),
      bufferId,
      'new',
    ];
  } else {
    returnValue.fields = _.map(fields, f => {
      if (f.id === buffer.id) return buffer;

      return f;
    });
  }

  return returnValue;
};

class FormBuilder extends React.Component {
  static getFormInitialValues(props) {
    const { form } = props;

    return {
      name: _.get(form, 'name'),
    };
  }

  constructor(props) {
    super(props);

    const formFields =
      props.formId === 'new' ? [] : _.get(props, 'form.fields', []);
    const fields = [...formFields, newFieldDefaults];

    this.state = {
      activeFieldId: null,
      activeFieldBuffer: null,
      fields,
      fieldsOrder: _.map(fields, 'id'),
    };
  }

  handleSubmit = values => {
    console.log('Submit', values);
  };

  handleSubmitSuccess = res => {
    console.log('Submit success', res);
  };

  handleSubmitFail = err => {
    console.log('Submit fail', err);
  };

  handleFieldClick = fieldId => {
    this.setState(prevState => {
      const { fields, fieldsOrder, activeFieldBuffer: buffer } = prevState;
      let returnValue = {
        activeFieldId: fieldId,
        activeFieldBuffer: _.find(fields, ['id', fieldId]),
      };

      if (buffer && prevState.activeFieldId !== fieldId) {
        returnValue = {
          ...returnValue,
          ...insertBuffer({
            buffer,
            fields,
            fieldsOrder,
          }),
        };
      }

      return returnValue;
    });
  };

  handleFieldsOrderChange = fieldsOrder => {
    this.setState({
      fieldsOrder,
    });
  };

  handleFieldRemove = fieldId => {
    this.setState(prevState => {
      return {
        fields: _.reject(prevState.fields, ['id', fieldId]),
        fieldsOrder: _.without(prevState.fieldsOrder, fieldId),
        activeFieldId:
          prevState.activeFieldId === fieldId ? null : prevState.activeFieldId,
        activeFieldBuffer:
          prevState.activeFieldId === fieldId
            ? null
            : prevState.activeFieldBuffer,
      };
    });
  };

  handleSaveField = field => {
    return new Promise(resolve => {
      if (field.id === 'new' && field.type && field.title) {
        this.setState(prevState => {
          const { fields, fieldsOrder } = insertBuffer({
            buffer: field,
            fields: prevState.fields,
            fieldsOrder: prevState.fieldsOrder,
          });
          const newField = _.find(fields, f => _.startsWith(f.id, 'new-'));

          return {
            fields,
            fieldsOrder,
            activeFieldId: newField.id,
            activeFieldBuffer: newField,
          };
        });
      } else {
        this.setState(() => ({
          activeFieldBuffer: field,
        }));
      }

      resolve(field);
    });
  };

  renderForm() {
    const {
      activeFieldId,
      activeFieldBuffer,
      fields,
      fieldsOrder,
    } = this.state;

    return (
      <Form
        initialValues={FormBuilder.getFormInitialValues(this.props)}
        onSubmit={this.handleSubmit}
        onSubmitSuccess={this.handleSubmitSuccess}
        onSubmitFail={this.handleSubmitFail}
      >
        <FormControl labelIntlMessage={messages.formNameFieldLabel} withStar>
          <Field name="name" component={InputText} />
        </FormControl>

        <FormControl labelIntlMessage={messages.fields}>
          <FieldsList
            items={_.map(
              fields,
              f => (f.id === activeFieldId ? activeFieldBuffer : f),
            )}
            order={fieldsOrder}
            onItemClick={this.handleFieldClick}
            onItemRemove={this.handleFieldRemove}
            onOrderChange={this.handleFieldsOrderChange}
            active={activeFieldId}
          />
        </FormControl>
      </Form>
    );
  }

  render() {
    const { formId, organiserId } = this.props;
    const { activeFieldId, fields } = this.state;
    const toolbarField = _.find(fields, ['id', activeFieldId]);

    return (
      <Grid maxWidth={1136}>
        <Header organiserId={organiserId} isNew={formId === 'new'} />
        <Content>
          <Main>{this.renderForm()}</Main>
          <Sidebar>
            <ToolBar field={toolbarField} onSave={this.handleSaveField} />
          </Sidebar>
        </Content>
      </Grid>
    );
  }
}

FormBuilder.propTypes = propTypes;
FormBuilder.defaultProps = defaultProps;

export default FormBuilder;
