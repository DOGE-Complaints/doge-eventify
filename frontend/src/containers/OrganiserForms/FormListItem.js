import React from 'react';
import PropTypes from 'prop-types';
import { injectIntl, intlShape, FormattedMessage } from 'react-intl';
import styled from 'styled-components';
import _ from 'lodash';

import { media } from 'styles';
import Link from 'containers/Link';
import Icon from 'components/Icon';
import SimpleTooltip from 'components/SimpleTooltip';

import messages from './messages';

const Item = styled.div`
  position: relative;
  border-radius: 2px;
  box-shadow: 0 0 4px 0 rgba(0, 0, 0, 0.16);
  background-color: #fff;
  border: solid 1px #e5e5e5;
  margin-bottom: 16px;
  padding: 16px 24px;
`;

const Title = styled.div`
  font-size: 16px;
  font-weight: 600;
  line-height: 1.375;
  color: ${props => props.theme.colors.gray.dark.hex};
`;

const Fields = styled.div`
  margin-top: 8px;
  font-size: 14px;
  line-height: 1.357142857;
  color: ${props => props.theme.colors.gray.normal.hex};
`;

const Controls = styled.div`
  position: absolute;
  top: 0;
  right: 0;
  bottom: 0;
  left: 0;
  border-radius: 2px;
  background-color: rgba(31, 37, 51, 0.9);
  z-index: 2;
  opacity: 0;
  visibility: hidden;
  transition: 0.3s opacity ease, 0.3s visibility ease;
  padding: 8px;

  ${media.greaterThan('sm')`
    padding: 16px;
    display: flex;
    flex-flow: column wrap;
    align-items: center;
    justify-content: center;
  `};

  ${Item}:hover & {
    opacity: 1;
    visibility: visible;
  }
`;

const Icons = styled.span`
  display: flex;
  flex-flow: row nowrap;
  align-items: center;
  justify-content: center;
  color: #fff;

  ${media.greaterThan('sm')`
    display: inline-flex;
    position: absolute;
    top: 50%;
    right: 24px;
    transform: translate3d(0, -66%, 0);
    transition: 0.25s transform ease;
    
    ${Item}:hover & {
      transform: translate3d(0, -50%, 0);
    }
  `};
`;

const IconButton = styled.button`
  padding: 0 8px;
  margin: 0 0 0 4px;
  line-height: 1;

  ${media.greaterThan('sm')`
    padding: 8px;
  `};

  &:focus {
    outline: 0;
  }

  > span {
    position: relative;
    display: inline-block;
  }
`;

const IconLink = IconButton.withComponent(Link).extend`
  text-decoration: none;
  color: #fff;
`;

const EditLink = styled(Link)`
  display: block;
  overflow: hidden;
  margin: 0 16px 8px;
  padding: 8px 16px;
  border: 1px solid #fff;
  border-radius: 20px;
  background-color: transparent;
  color: #fff;
  text-decoration: none;
  font-size: 16px;
  line-height: 1.157142857;
  text-align: center;
  min-width: 114px;

  ${media.greaterThan('sm')`
    display: inline-block;
    position: absolute;
    top: 50%;
    left: 50%;
    margin: 0;
    font-size: 14px;
    transform: translate3d(-50%, -66%, 0);
    transition: 0.25s color ease, 0.25s background-color ease, 0.25s transform ease;
    &:hover {
      background-color: #fff;
      color: #1f2533;
    }
    
    ${Item}:hover & {
      transform: translate3d(-50%, -50%, 0);
    }
 `};
`;

function OrganiserFormsListItem(props) {
  const { id, title, fields, organiserId, onDelete, onClone, intl } = props;
  const { formatMessage } = intl;
  const editLinkRoute = 'form-builder';
  const editLinkParams = { formId: id, organiserId };
  const fieldsTitles = _.map(fields, 'title').join(', ');

  const editIconTooltip = formatMessage(messages.editForm);
  const deleteIconTooltip = formatMessage(messages.deleteForm);
  const cloneIconTooltip = formatMessage(messages.duplicateForm);

  return (
    <Item>
      <Title>{title}</Title>

      {!_.isEmpty(fieldsTitles) && <Fields>{fieldsTitles}</Fields>}

      <Controls>
        <EditLink to={editLinkRoute} params={editLinkParams}>
          <FormattedMessage {...messages.editForm} />
        </EditLink>
        <Icons>
          <IconLink to={editLinkRoute} params={editLinkParams}>
            <span data-for="formlist-item" data-tip={editIconTooltip}>
              <Icon name="pen-alt" color="inherit" fontSize="18px" />
            </span>
          </IconLink>

          <IconButton type="button" onClick={onClone}>
            <span data-for="formlist-item" data-tip={cloneIconTooltip}>
              <Icon name="duplicate" color="inherit" fontSize="22px" />
            </span>
          </IconButton>

          <IconButton type="button" onClick={onDelete}>
            <span data-for="formlist-item" data-tip={deleteIconTooltip}>
              <Icon name="trash-alt" color="inherit" fontSize="18px" />
            </span>
          </IconButton>
        </Icons>
        <SimpleTooltip id="formlist-item" />
      </Controls>
    </Item>
  );
}

OrganiserFormsListItem.propTypes = {
  intl: intlShape.isRequired,
  onClone: PropTypes.func.isRequired,
  onDelete: PropTypes.func.isRequired,
  id: PropTypes.oneOfType([PropTypes.number, PropTypes.string]).isRequired,
  organiserId: PropTypes.number.isRequired,

  title: PropTypes.string,
  fields: PropTypes.arrayOf(PropTypes.object),
};

OrganiserFormsListItem.defaultProps = {
  title: null,
  fields: [],
};

export default injectIntl(OrganiserFormsListItem);
