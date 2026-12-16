import { find, filter, includes } from 'lodash';

const currencyCodes = [
  {
    code: 'RUB',
    name: 'Russian rouble',
    symbol: '\u20BD',
    symbolOnLeft: false,
  },
  { code: 'EUR', name: 'Euro', symbol: '\u20AC', symbolOnLeft: false },
  {
    code: 'USD',
    name: 'United States dollar',
    symbol: '\u0024',
    symbolOnLeft: true,
  },
  { code: 'UAH', name: 'Hryvnia', symbol: '\u20B4', symbolOnLeft: true },
  { code: 'GBP', name: 'Pound sterling', symbol: '\u00A3', symbolOnLeft: true },
  { code: 'CHF', name: 'Swiss franc', symbol: 'Fr.', symbolOnLeft: false },
];

const all = () => currencyCodes;
const findBy = (key, value) => find(currencyCodes, o => o[key] === value);
const filterBy = (key, value) =>
  filter(currencyCodes, o => includes(value, o[key]));

export default {
  all,
  findBy,
  filterBy,
};
