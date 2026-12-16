import axios from 'axios';

import EvtConfig from 'core/evt-config';

const requestByEndpoint = (endpoint, params, token) => {
  if (this.source) this.source.cancel('Request canceled by new request.');
  const CancelToken = axios.CancelToken;
  this.source = CancelToken.source();
  return axios.get(`${EvtConfig.stage.apiRootUrl}/${endpoint}`, {
    headers: {
      'Content-Type': 'application/json',
      Authorization: token,
    },
    cancelToken: this.source.token,
    params,
  });
};

const approveAndPublishPlace = (placeId, token) => {
  return axios({
    method: 'patch',
    url: `${EvtConfig.stage.apiRootUrl}/places/${placeId}/approveAndPublish`,
    headers: {
      Authorization: token,
    },
  });
};

const deletePlace = (placeId, token) => {
  return axios({
    method: 'delete',
    url: `${EvtConfig.stage.apiRootUrl}/places/${placeId}`,
    headers: {
      Authorization: token,
    },
  });
};

const deleteAddress = (addressId, token) => {
  return axios({
    method: 'delete',
    url: `${EvtConfig.stage.apiRootUrl}/addresses/${addressId}`,
    headers: {
      Authorization: token,
    },
  });
};

export {
  requestByEndpoint,
  approveAndPublishPlace,
  deletePlace,
  deleteAddress,
};
