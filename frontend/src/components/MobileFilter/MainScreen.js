/**
 * MobileFilterMainScreen
 */

import React from 'react';
import { FormattedMessage } from 'react-intl';
import { Field } from 'redux-form';
import _ from 'lodash';

import { words, phrases, dateTime, actionsMessages } from 'commonMessages';
import { contextTypes as stackNavigatorContextTypes } from 'components/StackNavigator';
import Collapse from 'components/Collapse';
import { AgeCategoryEnum } from 'core/evt-enums';
import withFormats from 'containers/Formats';
import { withTranslate } from 'containers/Translate';
import Screen from './components/Screen';
import Section from './components/Section';
import CheckboxButtonList from './components/CheckboxButtonList';
import DatesButton from './components/DatesButton';
import CheckboxList from './components/CheckboxList';
import FastPeriodChoiceList from './components/FastPeriodChoiceList';
import SelectedTags from './components/SelectedTags';
import { UI } from './constants';
import './styles.scss';

const propTypes = {
  stackNavigator: stackNavigatorContextTypes.stackNavigatorShape.isRequired,
};
const defaultProps = {};

const firstSevenLangs = _.take(UI.languages, 7);

class MobileFilterMainScreen extends React.PureComponent {
  constructor(props) {
    super(props);

    this.state = {
      periodChecked: [],
      weekdaysChecked: [],
      timeChecked: [],
      activitiesChecked: [],
    };
  }

  getGroupedActivities = () => {
    const { formatsTree, translate } = this.props;

    return _.map(formatsTree, formatGroup => ({
      name: `format-${formatGroup.id}`,
      label: formatGroup.children.map(child => translate(child.title)),
      value: _.map(formatGroup.children, 'id').join(','),
    }));
  };

  pushDatesPickerScreen = () => {
    this.props.stackNavigator.push('DatesPickerScreen');
  };

  pushFormatsScreen = () => {
    this.props.stackNavigator.push('FormatsScreen');
  };

  pushTagsScreen = () => {
    this.props.stackNavigator.push('TagsScreen');
  };

  pushLanguagesScreen = () => {
    this.props.stackNavigator.push('LanguagesScreen');
  };

  renderAdultPresenceSection = ({ input: { value: ageCategories = [] } }) => {
    const kids = _.map(
      [
        AgeCategoryEnum.BABY,
        AgeCategoryEnum.TODDLER,
        AgeCategoryEnum.PRIMARY,
        AgeCategoryEnum.TEEN,
      ],
      'name',
    );
    const isOpened = _.some(ageCategories, c => _.includes(kids, c));

    return (
      <Collapse isOpened={isOpened}>
        <Section titleMsg={phrases.adultPresence} withBorder>
          <Field
            name="adultPresence"
            items={UI.adultPresence}
            component={CheckboxList}
          />
        </Section>
      </Collapse>
    );
  };

  renderLanguages = ({ input }) => {
    const selectedLangs = input.value || [];
    const selectedItems = _.filter(UI.languages, ({ value }) =>
      _.includes(selectedLangs, value),
    );
    const items = _.uniqBy([...selectedItems, ...firstSevenLangs], 'value');

    return <CheckboxList input={input} items={items} />;
  };

  render() {
    return (
      <Screen>
        <Section titleMsg={words.when}>
          <DatesButton onClick={this.pushDatesPickerScreen} />
          <FastPeriodChoiceList />
        </Section>

        <Section titleMsg={dateTime.daysAndTime}>
          <Field
            name="weekDay"
            items={UI.weekdays}
            component={CheckboxButtonList}
          />

          <Field
            name="dayPart"
            items={UI.timeChoices}
            component={CheckboxButtonList}
          />
        </Section>

        <Section titleMsg={words.activities}>
          <Field
            name="formatId"
            items={this.getGroupedActivities()}
            component={CheckboxList}
          />

          <button
            type="button"
            styleName="link"
            onClick={this.pushFormatsScreen}
          >
            <FormattedMessage {...actionsMessages.selectMoreDetailed} />
          </button>
        </Section>

        <Section titleMsg={words.tags}>
          <SelectedTags />

          <button type="button" styleName="link" onClick={this.pushTagsScreen}>
            <FormattedMessage {...actionsMessages.chooseTags} />
          </button>
        </Section>

        <Section titleMsg={phrases.ageCategories}>
          <Field
            name="ageCategories"
            items={UI.ageCategories}
            component={CheckboxList}
            columns={2}
          />
        </Section>

        <Field
          name="ageCategories"
          component={this.renderAdultPresenceSection}
        />

        <Section titleMsg={words.languages}>
          <Field name="languages" component={this.renderLanguages} />

          <button
            type="button"
            styleName="link"
            onClick={this.pushLanguagesScreen}
          >
            <FormattedMessage {...actionsMessages.seeAllLanguages} />
          </button>
        </Section>
      </Screen>
    );
  }
}

MobileFilterMainScreen.propTypes = propTypes;
MobileFilterMainScreen.defaultProps = defaultProps;

export default withTranslate(withFormats(MobileFilterMainScreen));
