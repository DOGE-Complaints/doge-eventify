/**
 * MobileFilterTagsScreen
 */

import React from 'react';
import { Field } from 'redux-form';

import TagsCheckboxTree from 'containers/TagsCheckboxTree';
import Screen from './components/Screen';
import Section from './components/Section';
import './styles.scss';

const propTypes = {};
const defaultProps = {};

class MobileFilterTagsScreen extends React.PureComponent {
  renderTagsCheckboxTree = ({ input }) => {
    const checked = input.value || [];
    const onChange = input.onChange;
    return <TagsCheckboxTree checked={checked} onChange={onChange} />;
  };

  render() {
    return (
      <Screen>
        <Section>
          <Field name="tags" component={this.renderTagsCheckboxTree} />
        </Section>
      </Screen>
    );
  }
}

MobileFilterTagsScreen.propTypes = propTypes;
MobileFilterTagsScreen.defaultProps = defaultProps;

export default MobileFilterTagsScreen;
