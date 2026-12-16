import EvtConfig from 'core/evt-config';
import { base64encode } from 'shared/base64';

export const getFacebookLink = (calendarId, organiserId) => {
  const facebookAppId = EvtConfig.facebook.calendarAppId;
  const configObj = {
    organiserId,
    calendarId: calendarId,
  };
  const url = EvtConfig.stage.origin;
  const configJSON = JSON.stringify(configObj);
  const encodedConfigObj = base64encode(configJSON);

  return `https://www.facebook.com/dialog/pagetab?app_id=${
    facebookAppId
  }&redirect_uri=${url}/fb/index.php?app_data=${encodedConfigObj}`;
};
