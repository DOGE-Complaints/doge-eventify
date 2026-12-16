/**
 * UserLanguagesSelect
 */

import PropTypes from 'prop-types';

import React from 'react';
import { intlShape, injectIntl, FormattedMessage } from 'react-intl';
import { SortableElement, SortableHandle } from 'react-sortable-hoc';

import Icon from 'components/Icon';
import Radio from 'components/Radio';
import langs from 'constants/langs';
import messages from './messages';
import './styles.scss';

const propTypes = {
  number: PropTypes.number.isRequired,
  value: PropTypes.any.isRequired,
  isInterfaceLocale: PropTypes.bool.isRequired,
  canInterfaceLocale: PropTypes.bool.isRequired,
  onChangeInterfaceLocale: PropTypes.func.isRequired,
  onRemove: PropTypes.func.isRequired,
  intl: intlShape.isRequired,
};

const defaultProps = {};

const DragHandle = SortableHandle(() => <div styleName="sort-toggler-icon" />);
let comingSoonLangs = process.env.DISABLED_UI_LANGS;
if (process.env.BUILD_TARGET === 'dev') {
  comingSoonLangs = comingSoonLangs.filter(lang => lang !== 'Russian');
}

class SelectedListItem extends React.PureComponent {
  handleRemove = e => {
    const locale = e.target.value || e.currentTarget.value;
    this.props.onRemove(locale);
  };

  render() {
    const {
      number,
      value,
      isInterfaceLocale,
      canInterfaceLocale,
      intl,
    } = this.props;
    const lang = langs.findBy('code', value);
    const radioName = `radioInterfaceLocale-${value}`;
    let radioLabel = intl.formatMessage(messages.webSiteLanguage);

    const isComingSoonLang = comingSoonLangs.includes(lang.name);
    if (isComingSoonLang) {
      radioLabel = <FormattedMessage {...messages.willBaAvailableBefore} />;
    }
    return (
      <div styleName="lang">
        <div styleName="lang-col">
          <div styleName="lang-name">
            <span styleName="lang-name_num">{number}. </span>
            {lang.name}
          </div>
        </div>
        <div styleName="lang-col">
          <div styleName="sort-toggler">
            <DragHandle />
          </div>
        </div>
        <div styleName="lang-col">
          <div styleName="remove-button">
            <Icon
              name="trash-alt"
              source="fa"
              color="green"
              value={value}
              onClick={this.handleRemove}
              button
              wide
            />
          </div>
        </div>
        <div styleName="lang-col">
          {canInterfaceLocale ? (
            <Radio
              checked={isInterfaceLocale}
              onChange={this.props.onChangeInterfaceLocale}
              label={radioLabel}
              name={radioName}
              value={value}
              disabled={isComingSoonLang}
            />
          ) : (
            <span styleName="pale-desc">
              <FormattedMessage {...messages.notWebSiteLanguage} />
            </span>
          )}
        </div>
      </div>
    );
  }
}

SelectedListItem.propTypes = propTypes;
SelectedListItem.defaultProps = defaultProps;

export default SortableElement(injectIntl(SelectedListItem));
