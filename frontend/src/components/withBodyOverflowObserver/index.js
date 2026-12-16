/**
 *
 * withBodyOverflowObserver
 *
 */

import { compose, lifecycle, withState, withHandlers } from 'recompose';
import _ from 'lodash';

import canUseDom from 'utils/canUseDom';

export default compose(
  withState('bodyPaddingRight', 'onBodyPaddingRightChange', 0),
  lifecycle({
    componentDidMount() {
      if (!canUseDom()) return;

      const { onBodyPaddingRightChange } = this.props;
      const body = document.body;

      if (!this.observer) {
        this.observer = new MutationObserver(mutations => {
          const styleMutation = _.find(mutations, ['attributeName', 'style']);
          const overflow = _.get(styleMutation, 'target.style.overflow');
          const paddingRight =
            overflow === 'hidden'
              ? _.get(styleMutation, 'target.style.paddingRight')
              : 0;

          onBodyPaddingRightChange(paddingRight);
        });
      }

      this.observer.observe(body, {
        attributes: true,
        attributeFilter: ['style'],
        characterData: false,
        childList: false,
        subtree: false,
      });
    },

    componentWillUnmount() {
      this.observer.disconnect();
    },
  }),
);
