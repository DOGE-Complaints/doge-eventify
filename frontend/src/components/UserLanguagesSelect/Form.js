/**
 * UserLanguagesSelectForm
 */

import PropTypes from 'prop-types';

import React from 'react';
import { FormattedMessage, intlShape, injectIntl } from 'react-intl';
import { arrayMove } from 'react-sortable-hoc';
import _, { noop, first } from 'lodash';
import Immutable from 'seamless-immutable';
import { compose } from 'recompose';

import withUIFlags from 'containers/UIFlags';
import { withViewport } from 'core/responsive';
import { Row, Col } from 'components/Grid';
import Button from 'components/Button';
import Select from 'components/Select';
import langs from 'constants/langs';
import { actionsMessages } from 'commonMessages';
import SelectedList from './SelectedList';
import messages from './messages';
import styles from './styles.scss';

const allLangs = langs.all();

const propTypes = {
  selectedLocales: PropTypes.arrayOf(PropTypes.string).isRequired,
  defaultLocales: PropTypes.arrayOf(PropTypes.string),
  onChangeSelectedLocales: PropTypes.func.isRequired,
  onChangeInterfaceLocale: PropTypes.func.isRequired,
  viewport: PropTypes.object.isRequired,
  intl: intlShape.isRequired,
  setUIBoolFlag: PropTypes.func.isRequired,

  interfaceLocale: PropTypes.string,
  onSave: PropTypes.func,
  afterSave: PropTypes.func,
  onCancel: PropTypes.func,
  UIFlags: PropTypes.object,
};

const defaultProps = {
  interfaceLocale: 'en',
  defaultLocales: ['en'],
  onSelectLocale: noop,
  onRemoveLocale: noop,
  onSave: noop,
  afterSave: noop,
  onCancel: noop,
  UIFlags: {},
};

class UserLanguagesSelectForm extends React.PureComponent {
  constructor(props) {
    super(props);

    const { interfaceLocale, selectedLocales, defaultLocales } = this.props;
    const locales =
      selectedLocales.length > 0 ? selectedLocales : defaultLocales;
    this.state = {
      interfaceLocale,
      selectedLocales: locales,
    };
  }

  componentDidMount() {
    const { setUIBoolFlag, UIFlags } = this.props;
    const langDialogShown = _.get(UIFlags, 'langDialogShown', false);

    if (!langDialogShown) setUIBoolFlag('langDialogShown');
  }

  handleChangeInterfaceLocale = locale => {
    this.setState({
      interfaceLocale: locale,
    });
  };

  handleSortEnd = ({ oldIndex, newIndex }) => {
    const { selectedLocales } = this.state;
    this.setState({
      selectedLocales: arrayMove(selectedLocales, oldIndex, newIndex),
    });
  };

  removeLocale = locale => {
    const { selectedLocales, interfaceLocale } = this.state;
    const newLocales = selectedLocales.filter(l => l !== locale);
    const newInterfaceLocale = newLocales.includes(interfaceLocale)
      ? interfaceLocale
      : first(newLocales);
    this.setState({
      selectedLocales: selectedLocales.filter(l => l !== locale),
      interfaceLocale: newInterfaceLocale,
    });
  };

  addLocale = locale => {
    const { selectedLocales, interfaceLocale } = this.state;
    const newLocales = selectedLocales.concat([locale]);
    this.setState({
      selectedLocales: newLocales,
      interfaceLocale: interfaceLocale || first(newLocales),
    });
  };

  handleSave = () => {
    const {
      onChangeSelectedLocales,
      onChangeInterfaceLocale,
      onSave,
      afterSave,
    } = this.props;
    const { interfaceLocale, selectedLocales } = this.state;
    const newValues = {};

    if (selectedLocales !== this.props.selectedLocales) {
      onChangeSelectedLocales(Immutable.from(selectedLocales));
      newValues.languages = selectedLocales;
    }

    if (interfaceLocale !== this.props.interfaceLocale) {
      onChangeInterfaceLocale(interfaceLocale);
      newValues.interfaceLanguage = interfaceLocale;
    }

    onSave(newValues);
    afterSave();
  };

  render() {
    const { intl, viewport, onCancel } = this.props;
    const { selectedLocales, interfaceLocale } = this.state;
    const selectOptions = allLangs
      .filter(l => !selectedLocales.includes(l.code))
      .map(lang => ({
        label: lang.local,
        name: lang.name,
        value: lang.code,
      }));
    const selectedItemsEmpty = selectedLocales.length === 0;
    return (
      <div>
        <p styleName="label-text">
          <FormattedMessage {...messages.selectLabel} />
        </p>

        <Select
          options={selectOptions}
          placeholder={intl.formatMessage(messages.selectPlaceholder)}
          highlight={false}
          onChange={this.addLocale}
          autoBlur
          simpleValue
          scrollMenuIntoView={!viewport.isMobile}
        />

        <SelectedList
          items={selectedLocales}
          onRemoveItem={this.removeLocale}
          interfaceLocale={interfaceLocale}
          onChangeInterfaceLocale={this.handleChangeInterfaceLocale}
          onSortStart={this.handleSortStart}
          onSortEnd={this.handleSortEnd}
          helperClass={styles['sorting-helper']}
          axis="y"
          lockAxis="y"
          lockToContainerEdges
          useDragHandle
        />

        <div styleName="footer">
          <Row end="xs">
            <Col auto>
              <Button
                type="success"
                onClick={this.handleSave}
                disabled={selectedItemsEmpty}
                size="medium"
              >
                <FormattedMessage {...actionsMessages.saveText} />
              </Button>
            </Col>

            {onCancel && (
              <Col auto>
                <Button type="info" onClick={onCancel} size="medium">
                  <FormattedMessage {...actionsMessages.cancelText} />
                </Button>
              </Col>
            )}
          </Row>
        </div>
      </div>
    );
  }
}

UserLanguagesSelectForm.propTypes = propTypes;
UserLanguagesSelectForm.defaultProps = defaultProps;

export default compose(withViewport(), injectIntl, withUIFlags)(
  UserLanguagesSelectForm,
);
