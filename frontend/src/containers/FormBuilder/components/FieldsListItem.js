import React from 'react';
import PropTypes from 'prop-types';
import { FormattedMessage } from 'react-intl';
import { SortableElement, SortableHandle } from 'react-sortable-hoc';
import styled from 'styled-components';

import Icon from 'components/Icon/index';

import messages from '../messages';

const Container = styled.div`
  position: relative;
  border-radius: 2px;
  box-shadow: 0 0 4px 0 rgba(0, 0, 0, 0.16);
  background-color: #fff;
  border: solid 1px #e5e5e5;
  margin-bottom: 16px;
  overflow: hidden;

  &.active {
    box-shadow: 0 0 8px 1px rgba(0, 0, 0, 0.16);
  }

  &::before {
    content: '';
    display: block;
    position: absolute;
    top: 0;
    right: 0;
    bottom: 0;
    left: 0;
    border-radius: inherit;
    border: 2px solid ${props => props.theme.colors.green.normal.hex}; // need shorten
    opacity: ${props => (props.isActive ? '1' : '0')};
    transition: 0.3s opacity ease;
    z-index: 1;
  }

  &::after {
    content: '';
    display: block;
    position: absolute;
    border: 3px red;
    box-shadow: 0 4px 6px 0 rgba(0, 0, 0, 0.16);
    opacity: ${props => (props.isDrag ? '1' : '0')};
    transition: 0.3s opacity ease;
    z-index: 1;
  }
`;

const Content = styled.div`
  position: relative;
  display: flex;
  flex-flow: row nowrap;
  align-items: center;
  border-radius: inherit;
  z-index: 2;
  padding: 0 16px;
  overflow: hidden;
`;

const Title = styled.span`
  color: #484848;
  font-size: 14px;
  line-height: 1.357142857;
  flex: 1;
  padding: 14px 0;
  opacity: ${props => (props.isDraft ? '0.5' : '1')};
  transition: 0.3s opacity ease;
`;

const Type = styled.span`
  opacity: 0.5;
  color: #000;
  font-size: 14px;
  line-height: 1.357142857;
  margin-left: auto;
  min-width: 24%;
  padding: 14px 0;
`;

const Actions = styled.span`
  display: inline-flex;
  flex-flow: row nowrap;
  align-items: center;
  opacity: ${props => (props.isDraft ? '0' : '1')};
  visibility: ${props => (props.isDraft ? 'hidden' : 'visible')};
  transition: 0.3s opacity ease, 0.3s visibility ease;
`;

const ActionBtn = styled.span`
  padding: 14px 8px;
  margin: 0;
  opacity: 0.8;
  color: #727272;
  transition: 0.3s opacity ease;
  line-height: 1;
  position: relative;

  &:hover {
    opacity: 1;
    cursor: ${props => (props.draggable ? 'move' : 'pointer')};
  }

  &:focus {
    outline: 0;
  }
`;

const DragHandle = SortableHandle(() => (
  <ActionBtn draggable>
    <Icon name="bars" fontSize="18px" color="inherit" />
  </ActionBtn>
));

class FormBuilderFieldsListItem extends React.PureComponent {
  handleClick = e => {
    e.preventDefault();

    const { id, onClick } = this.props;
    onClick(id);
  };

  handleRemoveClick = e => {
    e.preventDefault();
    e.stopPropagation();

    const { id, onRemove } = this.props;
    onRemove(id);
  };

  render() {
    const { id, title, type, isActive, style } = this.props;
    const isDraft = id === 'new';

    return (
      <Container isActive={isActive} onClick={this.handleClick} style={style}>
        <Content>
          <Title isDraft={isDraft}>
            {title ? title : <FormattedMessage {...messages.fieldTitleHint} />}
          </Title>

          <Type>{type}</Type>

          <Actions isDraft={isDraft}>
            <ActionBtn onClick={this.handleRemoveClick}>
              <Icon name="trash-alt" fontSize="16px" color="inherit" />
            </ActionBtn>

            <DragHandle />
          </Actions>
        </Content>
      </Container>
    );
  }
}

FormBuilderFieldsListItem.propTypes = {
  onClick: PropTypes.func.isRequired,
  onRemove: PropTypes.func.isRequired,

  id: PropTypes.oneOfType([PropTypes.number, PropTypes.string]),
  title: PropTypes.string,
  description: PropTypes.string,
  type: PropTypes.string,
  isActive: PropTypes.bool,
  style: PropTypes.object,
};

FormBuilderFieldsListItem.defaultProps = {
  id: null,
  title: null,
  description: null,
  type: null,
  isActive: false,
  style: null,
};

export default SortableElement(FormBuilderFieldsListItem);
