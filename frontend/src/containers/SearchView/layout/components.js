import styled from 'styled-components';
import { connect } from 'react-redux';
import { createStructuredSelector } from 'reselect';
import { compose, branch, renderNothing } from 'recompose';

import { media } from 'src/styles';
import {
  makeSelectInstanceLayoutHeaderIsShow,
  makeSelectInstanceLayoutSidebarIsShow,
} from './selectors';

const sidebarWidth = 260;
const hideIfNoNeed = branch(props => !props.show, renderNothing);

/**
 * Container
 */
export const Container = styled.div`
  max-width: 1364px;
  margin: auto;

  ${media.greaterThan('sm')`
    display: flex;
    flex-flow: row wrap;
  `};
`;

/**
 * Main
 */
export const Main = styled.main`
  width: ${props => (props.wide ? '100%' : 'auto')};
  min-width: ${props => (props.wide ? '100%' : 'auto')};

  ${media.greaterThan('sm')`
    display: flex;
    flex: 1;
    flex-flow: column wrap;
    align-self: flex-start;

    min-width: ${props =>
      props.wide ? '100%' : 'calc(100% - ${sidebarWidth})'};
  `};
`;

/**
 * Header
 */
export const Header = styled.div`
  z-index: 1000;
  margin-bottom: 8px;
  min-height: 48px; // when header is sticky - hold space for it
  width: 100%;
`;

export const makeHeader = instance =>
  compose(
    connect(
      createStructuredSelector({
        show: makeSelectInstanceLayoutHeaderIsShow(instance),
      }),
    ),
    hideIfNoNeed,
  )(Header);

/**
 * Sidebar
 */
export const Sidebar = styled.div`
  padding-right: 6px;
  width: ${sidebarWidth + 6}px;
`;

export const makeSidebar = instance =>
  compose(
    connect(
      createStructuredSelector({
        show: makeSelectInstanceLayoutSidebarIsShow(instance),
      }),
    ),
    hideIfNoNeed,
  )(Sidebar);
