import styled from 'styled-components';

import Button from 'components/Button';

export const Trees = styled.div`
  display: flex;
  flex-flow: row nowrap;
  margin: 0 -6px;
`;

/**
 * Tree components
 */
export const Tree = styled.div`
  flex: 1;
  padding: 0 6px;
  min-width: 50%;
  width: 50%;
`;

export const TreeInner = styled.div`
  overflow: hidden;
  border: 1px solid #aaa;
  border-radius: 2px;
`;

export const TreeHeader = styled.div`
  display: flex;
  flex-flow: row nowrap;
  align-items: center;
  padding: 16px 12px;
  width: 100%;
  background-color: rgba(0, 0, 0, 0.08);
`;

export const TreeHeaderCol = styled.div`
  color: #484848;
  font-weight: 600;
  font-size: 14px;
  line-height: 1.142857143;

  &:first-child {
    flex: 1;
  }

  &:last-child {
    margin-left: auto;
    padding-left: 8px;
    min-width: 152px;
  }
`;

export const TreeRows = styled.div`
  > div {
    background-color: rgba(0, 0, 0, 0.08);
  }
`;

export const TreeTagLangs = styled.div`
  flex-grow: 0.25;
  flex-shrink: 1;
  margin-left: auto;
  padding-left: 8px;
  min-width: 152px;
  color: #484848;
  white-space: nowrap;
  font-size: 14px;
  line-height: 1.357142857;
`;

/**
 * Toolbar components
 */
export const Toolbar = styled.div`
  display: flex;
  flex-flow: row nowrap;
  align-items: stretch;
  margin-bottom: 16px;
  min-height: 48px;
`;

export const ToolbarSearch = styled.div`
  margin-right: 4px;
  min-width: 304px;
  width: 304px;
`;

export const ToolbarBtn = styled.button`
  display: inline-flex;
  position: relative;
  align-items: center;
  margin: 0 4px 0 0;
  padding: 4px 4px 4px 32px;
  color: #169688;
  transition: 0.3s color ease;

  &:hover {
    color: #bb6adf;
  }
`;

export const ToolbarBtnIcon = styled.span`
  display: flex;
  position: absolute;
  top: 50%;
  left: 8px;
  transform: translate(0, -50%);
`;

/**
 * Form components
 */
export const FormButtons = styled.div`
  display: flex;
  flex-flow: row nowrap;
  align-items: center;
  justify-content: flex-end;
  margin-top: 24px;
`;

export const FormButton = styled(Button)`
  margin-left: 8px;
`;

export const FormAddLangBtn = styled.button`
  margin-right: 4px;
  margin-bottom: 4px;
  padding: 4px;
  color: #484848;
  text-transform: uppercase;
  font-size: 14px;
  line-height: 1;

  transition: 0.3s color ease;

  &:hover {
    color: #bb6adf;
  }
`;
