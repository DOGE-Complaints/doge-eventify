import styled from 'styled-components';

export const Container = styled.div`
  display: flex;
  position: relative;
  flex: 1;
  overflow: hidden;
  width: 100%;
  height: 100%;
  border: ${props => (props.embedded ? '0' : '1px solid #aaa')};
  border-radius: ${props => (props.embedded ? '0' : '2px')};
  background: #fff;
`;

export const Input = styled.input`
  flex: 1;
  overflow: hidden;
  padding: 8px 36px 8px 8px;
  width: 100%;
  color: #484848;
  font-size: 1em;
  font-family: 'Open Sans', sans-serif;
  line-height: 1.33333;

  &::placeholder {
    color: #aaa;

    font-size: 1em;
    line-height: 1.33333;
    opacity: 1;
  }

  &:focus {
    outline: none;
  }
`;

export const SearchIconBtn = styled.button`
  display: flex;
  flex-flow: row nowrap;
  align-items: center;
  padding: 0;
  width: 100%;
  height: 100%;
  transition: 0.3s transform ease;
  transform: translate3d(0, 0, 0);
`;

export const Icons = styled.div`
  position: absolute;
  top: 0;
  right: 8px;
  bottom: 0;
  overflow: hidden;
  height: 100%;

  ${SearchIconBtn} {
    transform: translate3d(0, ${props => (props.showCross ? '-100%' : '0')}, 0);
  }
`;
