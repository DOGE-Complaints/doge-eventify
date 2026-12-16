/*
 *
 * TagsAdminView
 *
 */

import React from 'react';
import PropTypes from 'prop-types';
import { FormattedMessage } from 'react-intl';
import { connect } from 'react-redux';
import _ from 'lodash';
import {
  walk,
  map,
  find,
  changeNodeAtPath,
  removeNodeAtPath,
  insertNode,
} from 'react-sortable-tree';

import { actionsMessages, words, states, phrases } from 'commonMessages';
import { deleteTags, tagActions, loadAllTagsTree } from 'services/api/actions';
import { events as modalEvents } from 'containers/ModalProvider';
import ComponentLoading from 'core/components/ComponentLoading';
import SortableTree from 'components/SortableTree';
import SearchInput from 'components/SearchInput';
import Icon from 'components/Icon';
import shallowEqualArrays from 'utils/shallowEqualArrays';
import EditForm from './EditForm';
import {
  Trees,
  Tree,
  TreeHeader,
  TreeHeaderCol,
  TreeInner,
  TreeTagLangs,
  Toolbar,
  ToolbarSearch,
  ToolbarBtn,
  ToolbarBtnIcon,
} from './components';

const propTypes = {
  loadTagsTrees: PropTypes.func.isRequired,
  loadPlainTags: PropTypes.func.isRequired,
  updateTag: PropTypes.func.isRequired,
  createTag: PropTypes.func.isRequired,
  publishTag: PropTypes.func.isRequired,
  publishTagAndSetParent: PropTypes.func.isRequired,
  unpublishTag: PropTypes.func.isRequired,
  unpublishTagAndSetParent: PropTypes.func.isRequired,
  deleteTagsArr: PropTypes.func.isRequired,
};
const defaultProps = {};

const STATUS = {
  PENDING: 'PENDING',
  SUCCESS: 'SUCCESS',
  ERROR: 'ERROR',
};

export class TagsAdminView extends React.PureComponent {
  constructor(props) {
    super(props);

    this.state = {
      searchKeyword: '',
      publishedTags: [],
      unpublishedTags: [],
      publishedTagsSearchMatches: [],
      unpublishedTagsSearchMatches: [],
      publishedTagsSearchFocusOffset: 0,
      unpublishedTagsSearchFocusOffset: 0,
      busyTags: [],
      status: STATUS.PENDING,
    };

    this.pubTagsTreeId = 'admin-view-pub-tree';
    this.unpubTagsTreeId = 'admin-view-unpub-tree';
  }

  componentDidMount() {
    const { loadTagsTrees, loadPlainTags } = this.props;
    loadPlainTags();
    loadTagsTrees().then(({ payload, error }) => {
      if (error) {
        this.setState({
          status: STATUS.ERROR,
        });
      } else {
        this.setState({
          status: STATUS.SUCCESS,
          publishedTags: payload.published,
          unpublishedTags: payload.unpublished,
        });
      }
    });
  }

  onRequestEditTag = ({ node, path }) => {
    modalEvents.showModal({
      title: 'Edit tag',
      size: 'medium',
      children: ({ hideModal }) =>
        this.renderForm({
          hideModal,
          tag: node,
          tagNodePath: path,
        }),
    });
  };

  onRequestCreateNewTag = () => {
    modalEvents.showModal({
      title: 'Create tag',
      size: 'medium',
      children: ({ hideModal }) => this.renderForm({ hideModal }),
    });
  };

  getNodeKey = ({ node }) => node.id;

  getNextSearchFocusOffset = (matches, searchFocusOffset) => {
    if (!_.isEmpty(matches)) {
      const matchesCount = matches.length;
      return searchFocusOffset !== null
        ? (searchFocusOffset + 1) % matchesCount
        : matchesCount - 1;
    }

    return searchFocusOffset;
  };

  getPrevSearchFocusOffset = (matches, searchFocusOffset) => {
    if (!_.isEmpty(matches)) {
      const matchesCount = matches.length;
      return searchFocusOffset !== null
        ? (matchesCount + (searchFocusOffset - 1)) % matchesCount
        : matchesCount - 1;
    }

    return searchFocusOffset;
  };

  handleChangeSearchInput = e => {
    this.setState({
      searchKeyword: e.target.value,
    });
  };

  handleClearSearchInput = () => {
    this.setState({
      searchKeyword: '',
    });
  };

  handleKeyUpSearchInput = e => {
    // Enter or arrow up or arrow down
    if (e.keyCode === 13 || e.keyCode === 38 || e.keyCode === 40) {
      e.preventDefault();
      e.stopPropagation();

      const {
        publishedTagsSearchMatches,
        publishedTagsSearchFocusOffset,
        unpublishedTagsSearchMatches,
        unpublishedTagsSearchFocusOffset,
      } = this.state;

      const nextValueGetter =
        e.keyCode === 38
          ? this.getPrevSearchFocusOffset
          : this.getNextSearchFocusOffset;

      const nextPublishedTagsSearchFocusOffset = nextValueGetter(
        publishedTagsSearchMatches,
        publishedTagsSearchFocusOffset,
      );

      const nextUnpublishedTagsSearchFocusOffset = nextValueGetter(
        unpublishedTagsSearchMatches,
        unpublishedTagsSearchFocusOffset,
      );

      this.setState({
        publishedTagsSearchFocusOffset: nextPublishedTagsSearchFocusOffset,
        unpublishedTagsSearchFocusOffset: nextUnpublishedTagsSearchFocusOffset,
      });
    }
  };

  handleChangePublished = tree => {
    this.setState({
      publishedTags: tree,
    });
  };

  handleChangeUnpublished = tree => {
    this.setState({
      unpublishedTags: tree,
    });
  };

  handleSearchFinish = ({ matches, stateKey, stateFocusOffsetKey }) => {
    const isEqualState = shallowEqualArrays(
      this.state[stateKey],
      matches,
      (a, b) => this.getNodeKey(a) === this.getNodeKey(b),
    );

    if (!isEqualState) {
      this.setState({
        [stateKey]: matches,
        [stateFocusOffsetKey]: 0,
      });
    }
  };

  handlePublishedTagsSearchFinish = matches => {
    this.handleSearchFinish({
      matches,
      stateKey: 'publishedTagsSearchMatches',
      stateFocusOffsetKey: 'publishedTagsSearchFocusOffset',
    });
  };

  handleUnpublishedTagsSearchFinish = matches => {
    this.handleSearchFinish({
      matches,
      stateKey: 'unpublishedTagsSearchMatches',
      stateFocusOffsetKey: 'unpublishedTagsSearchFocusOffset',
    });
  };

  handleDeleteBtnClick = e => {
    e.preventDefault();
    const { publishedTags, unpublishedTags } = this.state;
    const checkedTags = this.findCheckedTagsInTree([
      ...publishedTags,
      ...unpublishedTags,
    ]);
    const ids = _.map(checkedTags, 'node.id');

    if (!_.isEmpty(ids)) {
      this.requestDeleteTags(ids);
    }
  };

  handleNodeCheckboxChange = targetNode => {
    if (_.get(targetNode, 'published')) {
      this.setState({
        unpublishedTags: this.uncheckAllTree(this.state.unpublishedTags),
      });
    } else {
      this.setState({
        publishedTags: this.uncheckAllTree(this.state.publishedTags),
      });
    }
  };

  handleMoveNode = ({ treeId, node, prevPath, nextPath, treeData }) => {
    const pathChanged = _.some([
      typeof prevPath !== typeof nextPath,
      _.isArray(prevPath) &&
        _.isArray(nextPath) &&
        !shallowEqualArrays(prevPath, nextPath),
    ]);
    const requireUpdatePubStatus = _.some([
      node.published && treeId === this.unpubTagsTreeId,
      !node.published && treeId === this.pubTagsTreeId,
    ]);
    const nextParentId =
      _.isArray(nextPath) && nextPath.length > 1
        ? _.get(nextPath, nextPath.length - 2, null)
        : null;
    const requireUpdateParent = pathChanged && node.parentId !== nextParentId;

    if (
      _.isNil(nextPath) ||
      (!requireUpdatePubStatus && !requireUpdateParent)
    ) {
      return;
    }

    const {
      updateTag,
      publishTag,
      unpublishTag,
      publishTagAndSetParent,
      unpublishTagAndSetParent,
    } = this.props;

    let updateMethod;
    if (requireUpdatePubStatus && requireUpdateParent) {
      updateMethod = node.published
        ? unpublishTagAndSetParent
        : publishTagAndSetParent;
    } else if (requireUpdatePubStatus) {
      updateMethod = node.published ? unpublishTag : publishTag;
    } else if (requireUpdateParent) {
      updateMethod = updateTag;
    }

    if (updateMethod) {
      const stateKey =
        treeId === this.pubTagsTreeId ? 'publishedTags' : 'unpublishedTags';

      this.setState(prevState => ({
        busyTags: [...prevState.busyTags, node.id],
        [stateKey]: treeData,
      }));

      updateMethod({
        id: node.id,
        title: node.title,
        parentId: nextParentId,
      }).then(({ payload, error }) => {
        if (error) {
          console.log(_.get(payload.message));
        }
        const data = _.get(payload, 'rawResponse', payload);

        this.setState(prevState => ({
          [stateKey]: this.changeTagAtPath({
            tree: prevState[stateKey],
            path: nextPath,
            tag: data,
          }),
          busyTags: _.without(prevState.busyTags, data.id),
        }));
      });
    }
  };

  handleSubmitForm = ({ id, title, parentId }) => {
    const { createTag, updateTag } = this.props;

    if (id) {
      return updateTag({ id, title, parentId });
    }
    return createTag({ title, parentId });
  };

  handleSubmitSuccessForm = ({ payload }, d, form) => {
    if (form.tag && form.tagNodePath) {
      const stateKey = form.tag.published ? 'publishedTags' : 'unpublishedTags';
      const newTree = this.changeTagAtPath({
        tree: this.state[stateKey],
        path: form.tagNodePath,
        tag: payload.rawResponse,
      });
      this.setState({
        [stateKey]: newTree,
      });
    } else {
      this.setState({
        unpublishedTags: insertNode({
          treeData: this.state.unpublishedTags,
          depth: 0,
          newNode: payload.rawResponse,
          getNodeKey: this.getNodeKey,
        }).treeData,
      });
    }
    form.onCancel();
  };

  handleSubmitFailureForm = (...args) => {
    console.log(args);
  };

  requestDeleteTags = ids => {
    this.setState(prevState => ({
      busyTags: [...prevState.busyTags, ...ids],
    }));

    this.props.deleteTagsArr(ids).then(({ payload, error }) => {
      if (error) {
        console.log(_.get(payload.message));
      }

      this.setState(prevState => ({
        publishedTags: this.deleteTagsFromTree({
          tree: prevState.publishedTags,
          ids,
        }),
        unpublishedTags: this.deleteTagsFromTree({
          tree: prevState.unpublishedTags,
          ids,
        }),
        busyTags: _.without(prevState.busyTags, ...ids),
      }));
    });
  };

  changeTagAtPath = ({ tree, path, tag }) =>
    changeNodeAtPath({
      treeData: tree,
      path,
      newNode: ({ node }) => ({ ...node, ...tag }),
      getNodeKey: this.getNodeKey,
      ignoreCollapsed: false,
    });

  uncheckAllTree = tree =>
    map({
      treeData: tree,
      callback: ({ node }) => ({ ...node, checked: false }),
      getNodeKey: this.getNodeKey,
      ignoreCollapsed: false,
    });

  deleteTagsFromTree = ({ tree, ids }) => {
    let newTreeData = tree;

    walk({
      treeData: tree,
      getNodeKey: this.getNodeKey,
      callback: ({ node, path }) => {
        if (ids.includes(node.id)) {
          newTreeData = removeNodeAtPath({
            treeData: newTreeData,
            path,
            getNodeKey: this.getNodeKey,
            ignoreCollapsed: false,
          });
        }
      },
      ignoreCollapsed: false,
    });
    return newTreeData;
  };

  findCheckedTagsInTree = tree => {
    const result = find({
      treeData: tree,
      getNodeKey: this.getNodeKey,
      expandFocusMatchPaths: false,
      searchMethod: ({ node }) => node.checked,
    });

    return result.matches;
  };

  treeSearchMethod = ({ node, searchQuery }) => {
    if (_.isEmpty(searchQuery)) return false;

    const title = _.get(node, 'title', {});
    const query = _.toLower(searchQuery);

    return _.every([
      _.isObject(title),
      _.size(title) > 0,
      _.size(_.find(title, o => _.includes(_.toLower(o), query))) > 0,
    ]);
  };

  canNodeDrag = ({ node }) => !this.state.busyTags.includes(node.id);

  canNodeDrop = ({ nextPath }) => {
    const { busyTags } = this.state;

    return !_.some(nextPath, id => busyTags.includes(id));
  };

  generateNodeProps = ({ node }) => {
    const { busyTags } = this.state;
    return {
      busy: busyTags.includes(node.id),
    };
  };

  renderToolbar() {
    return (
      <Toolbar>
        <ToolbarSearch>
          <SearchInput
            name="tags-admin-search"
            value={this.state.searchKeyword}
            onKeyUp={this.handleKeyUpSearchInput}
            onChange={this.handleChangeSearchInput}
            onClear={this.handleClearSearchInput}
          />
        </ToolbarSearch>

        <ToolbarBtn type="button" onClick={this.onRequestCreateNewTag}>
          <ToolbarBtnIcon>
            <Icon name="plus" color="inherit" fontSize="18px" />
          </ToolbarBtnIcon>

          <FormattedMessage {...actionsMessages.createNew} />
        </ToolbarBtn>

        <ToolbarBtn type="button" onClick={this.handleDeleteBtnClick}>
          <ToolbarBtnIcon>
            <Icon name="trash-alt" color="inherit" fontSize="18px" />
          </ToolbarBtnIcon>
          <FormattedMessage {...actionsMessages.deleteText} />
        </ToolbarBtn>
      </Toolbar>
    );
  }

  renderNodeLangs = ({ node }) => {
    const { title } = node;
    const titleWithoutEmptyValues = _.omitBy(title, _.isEmpty);
    const langs = _.sortBy(_.keys(titleWithoutEmptyValues));
    return <TreeTagLangs>{langs.map(_.capitalize).join(', ')}</TreeTagLangs>;
  };

  renderTree = ({ published }) => {
    const {
      searchKeyword,
      publishedTags,
      unpublishedTags,
      publishedTagsSearchFocusOffset,
      unpublishedTagsSearchFocusOffset,
    } = this.state;
    const headerFirstColMsg = published ? phrases.allTags : states.notApproved;
    const props = published
      ? {
          id: this.pubTagsTreeId,
          tree: publishedTags,
          onChange: this.handleChangePublished,
          searchFinishCallback: this.handlePublishedTagsSearchFinish,
          searchFocusOffset: publishedTagsSearchFocusOffset,
        }
      : {
          id: this.unpubTagsTreeId,
          tree: unpublishedTags,
          onChange: this.handleChangeUnpublished,
          searchFinishCallback: this.handleUnpublishedTagsSearchFinish,
          searchFocusOffset: unpublishedTagsSearchFocusOffset,
        };

    return (
      <Tree>
        <TreeInner>
          <TreeHeader>
            <TreeHeaderCol>
              <FormattedMessage {...headerFirstColMsg} />
            </TreeHeaderCol>

            <TreeHeaderCol>
              <FormattedMessage {...words.languages} />
            </TreeHeaderCol>
          </TreeHeader>

          <SortableTree
            {...props}
            getNodeKey={this.getNodeKey}
            searchMethod={this.treeSearchMethod}
            searchQuery={searchKeyword}
            extraNodeContentRenderer={this.renderNodeLangs}
            onNodeCheckboxChange={this.handleNodeCheckboxChange}
            onMoveNode={this.handleMoveNode}
            onNodeTitleClick={this.onRequestEditTag}
            generateNodeProps={this.generateNodeProps}
            canDrag={this.canNodeDrag}
            canDrop={this.canNodeDrop}
            // rowsListClassName={styles['tree__rows-list']}
            dndType="admin-edit-tags"
            maxDepth={2}
          />
        </TreeInner>
      </Tree>
    );
  };

  renderForm = ({ hideModal, tag, tagNodePath }) => (
    <EditForm
      tag={tag}
      tagNodePath={tagNodePath}
      initialValues={tag}
      onCancel={hideModal}
      onSubmit={this.handleSubmitForm}
      onSubmitSuccess={this.handleSubmitSuccessForm}
      onSubmitFailure={this.handleSubmitFailureForm}
    />
  );

  render() {
    const { status } = this.state;

    if (status === STATUS.PENDING) {
      return <ComponentLoading fullPage />;
    } else if (status === STATUS.ERROR) {
      return <div>Oops, error</div>;
    }

    return (
      <div>
        {this.renderToolbar()}

        <Trees>
          {this.renderTree({ published: true })}

          {this.renderTree({ published: false })}
        </Trees>
      </div>
    );
  }
}

TagsAdminView.propTypes = propTypes;
TagsAdminView.defaultProps = defaultProps;

function mapDispatchToProps(dispatch) {
  return {
    loadTagsTrees: () => dispatch(loadAllTagsTree()),
    loadPlainTags: () => dispatch(tagActions.load()),
    updateTag: ({ id, ...data }) => dispatch(tagActions.update(id, data)),
    createTag: data => dispatch(tagActions.create(data)),
    publishTag: tag => dispatch(tagActions.publish(tag)),
    publishTagAndSetParent: tag =>
      dispatch(tagActions.publishAndSetParent(tag)),
    unpublishTag: ({ id }) => dispatch(tagActions.unpublish(id)),
    unpublishTagAndSetParent: tag =>
      dispatch(tagActions.unpublishAndSetParent(tag)),
    deleteTagsArr: ids => dispatch(deleteTags(ids)),
  };
}

export default connect(null, mapDispatchToProps)(TagsAdminView);
