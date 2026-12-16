import PropTypes from 'prop-types';
import React from 'react';
import { connect } from 'react-redux';
import { FormattedMessage } from 'react-intl';
import { Field, untouch } from 'redux-form';
import _ from 'lodash';

import { Row, Col } from 'components/Grid';
import Label from 'components/Label';
import Button from 'components/Button';
import renderInputText from 'components/InputText/render';
import renderSelect from 'components/Select/render';
import {
  makeSelectLangs,
  makeSelectActiveLang,
} from 'containers/ContentEditLangs/selectors';
import { ActiveLangSwitch } from 'containers/ContentEditLangs';
import { actionsMessages } from 'commonMessages';
import { ageCategorySelectOptions } from './constants';
import { ageNormalize, parseSelectValue, formatSelectValue } from './utils';
import FormField from './FormField';
import messages from './messages';

const propTypes = {
  fields: PropTypes.object.isRequired,

  submitting: PropTypes.bool,
  langs: PropTypes.arrayOf(PropTypes.string),
  activeLang: PropTypes.string,
};

const defaultProps = {
  submitting: false,
  langs: [],
  activeLang: null,
};

class ManagePriceCategoriesFormFields extends React.PureComponent {
  constructor(props) {
    super(props);

    this.state = {
      showNewCategoryTitleError: false,
    };
  }

  showNewCategoryTitleError = () => {
    this.setState({
      showNewCategoryTitleError: true,
    });
  };

  hideNewCategoryTitleError = () => {
    this.setState({
      showNewCategoryTitleError: false,
    });
  };

  handleFieldDelete = e => {
    e.preventDefault();

    this.props.fields.remove(_.toNumber(e.currentTarget.value));
  };

  handleNewCategoryTitleChange = e => {
    if (_.isEmpty(e.target.value)) {
      this.showNewCategoryTitleError();
    } else {
      this.hideNewCategoryTitleError();
    }
  };

  renderAddNewButton = ({ input, meta, arrayPush, disabled }) => {
    const onClick = e => {
      e.preventDefault();

      const title = _.get(input, 'value.title');
      const titleValues = _.values(title);
      if (
        !title ||
        _.isEmpty(titleValues) ||
        _.some(_.values(title), o => _.isEmpty(o))
      ) {
        this.showNewCategoryTitleError();
        return;
      }

      arrayPush(input.value);
      input.onChange({
        title: {},
        ageCategories: [],
        ageFrom: null,
        ageTo: null,
      });

      meta.dispatch(
        untouch(
          meta.form,
          `${input.name}.ageCategories`,
          `${input.name}.ageFrom`,
          `${input.name}.ageTo`,
        ),
      );
      this.hideNewCategoryTitleError();
    };

    return (
      <Button type="success" onClick={onClick} disabled={disabled} wide>
        <FormattedMessage {...actionsMessages.addText} />
      </Button>
    );
  };

  render() {
    const { fields, activeLang, langs, submitting } = this.props;
    const { showNewCategoryTitleError } = this.state;
    const langsEmpty = langs.length === 0;
    const newRowFieldname = `new_${fields.name}`;

    return (
      <div>
        <Row top="xs">
          <Col xs={3} style={{ position: 'relative' }}>
            <div style={{ position: 'absolute', top: 0, right: 4 }}>
              <ActiveLangSwitch />
            </div>
            <Label>
              <FormattedMessage {...messages.editFormNameLabel} />
            </Label>
            <Field
              name={`${newRowFieldname}.title.${activeLang}`}
              placeholderIntl={messages.editFormNamePlaceholder}
              type="text"
              disabled={langsEmpty}
              component={renderInputText}
              forceShowError={showNewCategoryTitleError}
              onChange={this.handleNewCategoryTitleChange}
            />
          </Col>
          <Col xs={5}>
            <Label>
              <FormattedMessage {...messages.editFormAgeCategoriesLabel} />
            </Label>
            <Field
              name={`${newRowFieldname}.ageCategories`}
              type="select-multiple"
              options={ageCategorySelectOptions}
              component={renderSelect}
              highlight={false}
              parse={parseSelectValue}
              format={formatSelectValue}
              multi
            />
          </Col>
          <Col xs={1}>
            <Label>
              <FormattedMessage {...messages.editFormMinAgeLabel} />
            </Label>
            <Field
              name={`${newRowFieldname}.ageFrom`}
              placeholderIntl={messages.editFormMinAgeLabel}
              type="text"
              normalize={ageNormalize}
              component={renderInputText}
              size="xs"
              alignValue="center"
            />
          </Col>
          <Col xs={1}>
            <Label>
              <FormattedMessage {...messages.editFormMaxAgeLabel} />
            </Label>
            <Field
              name={`${newRowFieldname}.ageTo`}
              placeholderIntl={messages.editFormMaxAgeLabel}
              type="text"
              normalize={ageNormalize}
              component={renderInputText}
              size="xs"
              alignValue="center"
            />
          </Col>
          <Col xs={2} style={{ marginTop: 30 }}>
            <Field
              name={newRowFieldname}
              component={this.renderAddNewButton}
              activeLang={activeLang}
              arrayPush={fields.push}
              disabled={submitting}
            />
          </Col>
        </Row>

        {fields.map((member, index) => (
          <FormField
            key={member}
            name={member}
            index={index}
            activeLang={activeLang}
            onDelete={this.handleFieldDelete}
          />
        ))}
      </div>
    );
  }
}

ManagePriceCategoriesFormFields.propTypes = propTypes;
ManagePriceCategoriesFormFields.defaultProps = defaultProps;

export default connect(state => ({
  activeLang: makeSelectActiveLang()(state),
  langs: makeSelectLangs()(state),
}))(ManagePriceCategoriesFormFields);
