/**
 * MobileFilter
 */

import React from 'react';
import PropTypes from 'prop-types';
import _ from 'lodash';

import { actionsMessages, words } from 'commonMessages';
import StackNavigator from 'components/StackNavigator';
import FilterForm from 'containers/EventsView/Form';
import Header from './components/Header';
import Footer from './components/Footer';
import MainScreen from './MainScreen';
import DatesPickerScreen from './DatesPickerScreen';
import FormatsScreen from './FormatsScreen';
import TagsScreen from './TagsScreen';
import LanguagesScreen from './LanguagesScreen';
import './styles.scss';

const propTypes = {
  affiche: PropTypes.object,
};
const defaultProps = {
  affiche: null,
};

const navigatorProps = {
  screens: {
    MainScreen: {
      view: MainScreen,
      title: words.filters,
      footerButtonTitle: actionsMessages.seeActivities,
    },
    DatesPickerScreen: {
      view: DatesPickerScreen,
      title: words.when,
      footerButtonTitle: actionsMessages.applyText,
    },
    FormatsScreen: {
      view: FormatsScreen,
      title: words.activities,
      footerButtonTitle: actionsMessages.applyText,
    },
    TagsScreen: {
      view: TagsScreen,
      title: words.tags,
      footerButtonTitle: actionsMessages.applyText,
    },
    LanguagesScreen: {
      view: LanguagesScreen,
      title: words.languages,
      footerButtonTitle: actionsMessages.applyText,
    },
  },
  renderHeader: ({ stackNavigator }) => {
    const screen = _.get(stackNavigator.screens, stackNavigator.topScreen);

    return (
      screen && (
        <Header
          titleMsg={screen.title}
          onCloseClick={stackNavigator.pop}
          screen={stackNavigator.topScreen}
        />
      )
    );
  },
  renderFooter: ({ stackNavigator }) => {
    const screen = _.get(stackNavigator.screens, stackNavigator.topScreen);
    const affiche = _.get(stackNavigator, 'props.affiche', null);
    return (
      screen && (
        <Footer
          titleMsg={screen.footerButtonTitle}
          onClick={stackNavigator.pop}
          screen={stackNavigator.topScreen}
          affiche={affiche}
        />
      )
    );
  },
};

class MobileFilter extends React.PureComponent {
  render() {
    const { affiche } = this.props;
    return (
      <FilterForm>
        <div styleName="container">
          <StackNavigator {...navigatorProps} affiche={affiche} />
        </div>
      </FilterForm>
    );
  }
}

MobileFilter.propTypes = propTypes;
MobileFilter.defaultProps = defaultProps;

export default MobileFilter;
