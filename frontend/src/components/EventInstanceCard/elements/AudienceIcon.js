import React from 'react';
import PropTypes from 'prop-types';
import { FormattedHTMLMessage } from 'react-intl';
import _ from 'lodash';

import { AgeCategoryEnum, EventAudienceEnum } from 'core/evt-enums';
import Tooltip from 'components/Tooltip';
import Icon from 'components/Icon';
import './styles.scss';

const getIconNameByAudience = (audience, stroke) => {
  let returnValue = null;

  if (audience === EventAudienceEnum.KIDS) {
    returnValue = 'kids';
  } else if (audience === EventAudienceEnum.ADULTS) {
    returnValue = 'adults';
  } else if (audience === EventAudienceEnum.FAMILY) {
    returnValue = 'family';
  }

  if (returnValue && stroke === 'filled') {
    returnValue = `${returnValue}-fill`;
  }

  return returnValue;
};

function AudienceIcon({ ageCategories, stroke, fontSize, stylesMap }) {
  const audience = EventAudienceEnum.fromAgeCategories(ageCategories);
  const iconName = getIconNameByAudience(audience, stroke);
  const style = _.get(stylesMap, audience.name.toLowerCase(), null);

  if (!iconName) return null;

  const icon = (
    <Icon name={iconName} color="green" fontSize={fontSize} style={style} />
  );
  const tooltipMsg = <FormattedHTMLMessage {...audience.translate} />;

  return (
    <Tooltip
      getTooltipContainer={_.identity}
      overlay={tooltipMsg}
      size="small"
      type="dark"
    >
      <div styleName="audience">{icon}</div>
    </Tooltip>
  );
}

AudienceIcon.propTypes = {
  ageCategories: PropTypes.arrayOf(PropTypes.oneOf(AgeCategoryEnum.allNames))
    .isRequired,

  stroke: PropTypes.oneOf(['filled', 'linear']),
  fontSize: PropTypes.string,
  stylesMap: PropTypes.shape({
    kids: PropTypes.object,
    adults: PropTypes.object,
    family: PropTypes.object,
  }),
};

AudienceIcon.defaultProps = {
  stroke: 'linear',
  fontSize: 'inherit',
  stylesMap: null,
};

export default AudienceIcon;
