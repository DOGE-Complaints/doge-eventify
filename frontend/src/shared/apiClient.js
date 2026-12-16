const axios = require('axios');

module.exports = axios.create({
  baseURL: process.env.API_URL || 'https://dev.eventifyapp.com/api',
  responseType: 'json',
});
