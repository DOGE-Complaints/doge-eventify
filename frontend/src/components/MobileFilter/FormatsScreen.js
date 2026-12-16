/**
 * MobileFilterFormatsScreen
 */
import PropTypes from 'prop-types';

import React from 'react';
import { Field } from 'redux-form';

import { withTranslate } from 'containers/Translate';
import withFormats from 'containers/Formats';
import Screen from './components/Screen';
import Section from './components/Section';
import CheckboxList from './components/CheckboxList';
import './styles.scss';

const propTypes = {
  translate: PropTypes.func.isRequired,

  formatsTree: PropTypes.array,
};
const defaultProps = {
  formatsTree: [],
};

class MobileFilterFormatsScreen extends React.PureComponent {
  render() {
    const { formatsTree, translate } = this.props;

    return (
      <Screen>
        {formatsTree.map(formatGroup => {
          return (
            <Section key={formatGroup.id} title={formatGroup.title}>
              <Field
                name="formatId"
                component={CheckboxList}
                items={formatGroup.children.map(o => ({
                  name: String(o.id),
                  value: o.id,
                  label: translate(o.title),
                }))}
                columns={2}
              />
            </Section>
          );
        })}
      </Screen>
    );
  }
}

MobileFilterFormatsScreen.propTypes = propTypes;
MobileFilterFormatsScreen.defaultProps = defaultProps;

export default withTranslate(withFormats(MobileFilterFormatsScreen));
