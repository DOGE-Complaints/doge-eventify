/**
 * MobileFilterLanguagesScreen
 */

import React from 'react';
import PropTypes from 'prop-types';
import { Field } from 'redux-form';
import { connect } from 'react-redux';
import _ from 'lodash';

import ComponentLoading from 'core/components/ComponentLoading';
import { getEventsAvailableLanguages } from 'services/api/actions';
import Screen from './components/Screen';
import Section from './components/Section';
import CheckboxList from './components/CheckboxList';
import { UI } from './constants';
import './styles.scss';

const propTypes = {
  getEventsAvailableLanguages: PropTypes.func.isRequired,
};
const defaultProps = {};

class MobileFilterLanguagesScreen extends React.PureComponent {
  constructor(props) {
    super(props);

    this.state = {
      isLoading: true,
      languages: [],
    };
  }

  componentDidMount() {
    this.props.getEventsAvailableLanguages().then(({ payload, error }) => {
      if (!error) {
        const { langs: codes } = payload;

        this.setState({
          isLoading: false,
          languages: _.filter(UI.languages, ({ value }) =>
            codes.includes(value),
          ),
        });
      }
    });
  }

  render() {
    const { isLoading, languages } = this.state;

    return (
      <Screen>
        <Section>
          {isLoading ? (
            <ComponentLoading fullPage />
          ) : (
            <Field
              name="languages"
              items={languages}
              component={CheckboxList}
            />
          )}
        </Section>
      </Screen>
    );
  }
}

MobileFilterLanguagesScreen.propTypes = propTypes;
MobileFilterLanguagesScreen.defaultProps = defaultProps;

export default connect(null, { getEventsAvailableLanguages })(
  MobileFilterLanguagesScreen,
);
