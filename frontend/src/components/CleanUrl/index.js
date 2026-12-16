/**
 *
 * CleanUrl
 *
 */

import React from 'react';
import PropTypes from 'prop-types';
import urlParse from 'url-parse';
import cx from 'classnames';
import _ from 'lodash';

import Icon from 'components/Icon';
import { UrlTypesEnum } from 'core/evt-enums';
import './styles.scss';

function defaultGetIconProps(type) {
  switch (UrlTypesEnum.of(type || 'NULL')) {
    case UrlTypesEnum.TWITTER:
      return { name: 'twitter', fontSize: '20px' };
    case UrlTypesEnum.INSTAGRAM:
      return { name: 'instagram', fontSize: '20px' };
    case UrlTypesEnum.FACEBOOK:
      return { name: ['fab', 'facebook'], source: 'fa', fontSize: '22px' };
    case UrlTypesEnum.VKONTAKTE:
      return { name: 'vkontakte', fontSize: '22px' };
    case UrlTypesEnum.YOUTUBE:
      return { name: ['fab', 'youtube'], source: 'fa', fontSize: '22px' };
    default:
      return { name: 'globe', fontSize: '20px' };
  }
}

const isSocialAccountUrl = type => {
  if (!type) return false;
  const typeEnum = UrlTypesEnum.of(type);
  return _.some([
    typeEnum === UrlTypesEnum.TWITTER,
    typeEnum === UrlTypesEnum.INSTAGRAM,
    typeEnum === UrlTypesEnum.FACEBOOK,
    typeEnum === UrlTypesEnum.VKONTAKTE,
    typeEnum === UrlTypesEnum.YOUTUBE,
  ]);
};

const getUrlText = (input, type) => {
  const url = urlParse(input);

  if (isSocialAccountUrl(type)) {
    return _.last(url.pathname.split('/'));
  }

  return input.replace(/^(?:https?:\/\/)?(?:www\.)?/i, '');
};

const propTypes = {
  url: PropTypes.string.isRequired,

  title: PropTypes.string,
  type: PropTypes.oneOf(UrlTypesEnum.allNames),
  target: PropTypes.string,
  withIcon: PropTypes.bool,
  className: PropTypes.string,
  style: PropTypes.object,
  getIconProps: PropTypes.func,
  theme: PropTypes.oneOf(['basic']),
  textOverflow: PropTypes.bool,
  disabled: PropTypes.bool,
};

const defaultProps = {
  title: '',
  type: null,
  target: '_blank',
  withIcon: true,
  getIconProps: defaultGetIconProps,
  className: null,
  style: null,
  theme: 'basic',
  textOverflow: true,
  disabled: false,
};

function CleanUrl(props) {
  const {
    url,
    title,
    type,
    target,
    withIcon,
    getIconProps,
    className,
    style,
    theme,
    textOverflow,
    disabled,
  } = props;
  const finalUrl = _.trimEnd(
    /^http(s)?:\/\//.test(url) ? url : `http://${url}`,
    ['/'],
  );
  const styleName = cx('url', {
    'url--with-icon': withIcon,
    'url--basic': theme === 'basic',
    'url--text-overflow': textOverflow,
    'url--disabled': disabled,
  });
  const Element = disabled ? 'span' : 'a';
  const elementProps = disabled
    ? {}
    : {
        href: finalUrl,
        title,
        target,
        rel: 'noopener noreferrer',
      };

  return (
    <Element
      className={className}
      styleName={styleName}
      style={style}
      {...elementProps}
    >
      {withIcon && (
        <span styleName="icon">
          <Icon color="inherit" {...getIconProps(type)} />
        </span>
      )}

      <span styleName="text">{getUrlText(finalUrl, type)}</span>
    </Element>
  );
}

CleanUrl.propTypes = propTypes;
CleanUrl.defaultProps = defaultProps;

export default CleanUrl;
