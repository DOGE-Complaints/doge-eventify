import axios from 'axios';

export const fetchTranslations = locale =>
  axios.get(`/translations/${locale}.json`, {
    responseType: 'json',
  });
