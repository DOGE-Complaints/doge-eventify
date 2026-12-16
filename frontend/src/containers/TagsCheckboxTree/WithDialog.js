/**
 *
 * TagsCheckboxTreeWithDialog
 */

import PropTypes from 'prop-types';

import React from 'react';
import { FormattedMessage } from 'react-intl';
import { connect } from 'react-redux';
import _ from 'lodash';
import shortid from 'shortid';
import { createSelector } from 'reselect';

import ComponentLoading from 'core/components/ComponentLoading';
import Button from 'components/Button';
import { actionsMessages, words } from 'commonMessages';
import { loadAllTagsTree, tagActions } from 'services/api/actions';
import { makeSelectTagsTree } from 'services/api/selectors';
import Translate from 'containers/Translate';
import Modal from 'components/Modal';
import TagsCheckboxTree from './TagsCheckboxTree';
import messages from './messages';
import './styles.scss';

const propTypes = {
  onChange: PropTypes.func.isRequired,
  loadTags: PropTypes.func.isRequired,
  loadTagsTree: PropTypes.func.isRequired,

  tags: PropTypes.object,
  checked: PropTypes.array,
  disabled: PropTypes.bool,
};

const defaultProps = {
  tags: null,
  checked: [],
  disabled: false,
};

export class TagsCheckboxTreeWithDialog extends React.PureComponent {
  constructor(props) {
    super(props);

    this.state = {
      isLoading: true,
      showModal: false,
      buffer: this.props.checked || [],
    };
  }

  componentDidMount() {
    Promise.all([this.props.loadTags(), this.props.loadTagsTree()]).then(() => {
      this.setState({
        isLoading: false,
      });
    });
  }

  handleDialogSave = () => {
    this.props.onChange(this.state.buffer);
    this.hideModal();
  };

  handleChangeBuffer = value => {
    this.setState({
      buffer: value,
    });
  };

  showModal = () => {
    this.setState({
      showModal: true,
      buffer: this.props.checked,
    });
  };

  hideModal = () => {
    this.setState({
      showModal: false,
    });
  };

  renderModal = () => {
    const { buffer, showModal } = this.state;
    return (
      <Modal
        titleIntl={words.tags}
        size="small"
        onSave={this.handleDialogSave}
        show={showModal}
        hideModal={this.hideModal}
        withButtons
      >
        <div styleName="dialog-tree">
          <TagsCheckboxTree
            {...this.props}
            onChange={this.handleChangeBuffer}
            checked={buffer}
          />
        </div>
      </Modal>
    );
  };

  render() {
    const { isLoading } = this.state;
    const { tags, checked, disabled } = this.props;
    const noTagsChecked = _.isEmpty(checked);
    const buttonLabel = noTagsChecked
      ? actionsMessages.addTags
      : actionsMessages.editTags;

    return isLoading ? (
      <ComponentLoading />
    ) : (
      <div>
        {noTagsChecked && (
          <p styleName="tags-placeholder">
            <FormattedMessage {...messages.tagsExample} />
          </p>
        )}
        <div styleName="tags-list">
          {_.map(checked, o => {
            const tag = _.isObject(o) ? o : _.get(tags, o);
            const key = _.get(tag, 'id', shortid.generate());
            const title = _.get(tag, 'title');
            return (
              <span key={key} styleName="tags-list__item">
                {_.isObject(title) ? (
                  <Translate value={title} />
                ) : (
                  _.get(tag, 'label')
                )}
              </span>
            );
          })}
        </div>

        <Button type="success" onClick={this.showModal} disabled={disabled}>
          <FormattedMessage {...buttonLabel} />
        </Button>

        {this.renderModal()}
      </div>
    );
  }
}

TagsCheckboxTreeWithDialog.propTypes = propTypes;
TagsCheckboxTreeWithDialog.defaultProps = defaultProps;

const selectTagsTree = makeSelectTagsTree();
const selectTagsFromTree = createSelector(selectTagsTree, tree => {
  const tagsArray = _.flatMap(
    tree,
    node => (_.isArray(node.children) ? [node, ...node.children] : node),
  );

  return _.keyBy(tagsArray, 'id');
});

function mapStateToProps(state) {
  return {
    tags: selectTagsFromTree(state),
  };
}

function mapDispatchToProps(dispatch) {
  return {
    loadTagsTree: () => dispatch(loadAllTagsTree()),
    loadTags: () => dispatch(tagActions.load()),
  };
}

export default connect(mapStateToProps, mapDispatchToProps)(
  TagsCheckboxTreeWithDialog,
);
