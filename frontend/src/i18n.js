/**
 * i18n.js
 *
 * This will setup the i18n language files and locale data
 */

import { addLocaleData } from 'react-intl';
import enLocaleData from 'react-intl/locale-data/en';
import ruLocaleData from 'react-intl/locale-data/ru';
import frLocaleData from 'react-intl/locale-data/fr';
import nlLocaleData from 'react-intl/locale-data/nl';

addLocaleData(enLocaleData);
addLocaleData(ruLocaleData);
addLocaleData(frLocaleData);
addLocaleData(nlLocaleData);

export const appLocales = ['en', 'ru', 'fr', 'nl'];
