/**
 *
 * TagsCheckboxTree
 */

import PropTypes from 'prop-types';

import React from 'react';
import { FormattedMessage } from 'react-intl';
import { connect } from 'react-redux';
import { createSelector } from 'reselect';
import { compose } from 'recompose';
import _ from 'lodash';

import { withViewport } from 'core/responsive';
import ComponentLoading from 'core/components/ComponentLoading';
import { getTranslateKey } from 'containers/Translate';
import Select from 'components/Select';
import EvtSelectbox from 'components/EvtSelectbox';
import Tree from 'components/Tree';
import {
  loadTagsTree,
  loadAllTagsTree,
  tagActions,
} from 'services/api/actions';
import {
  makeSelectTagsTree,
  makeSelectUserLanguages,
} from 'services/api/selectors';
import { makeSelectLocale } from 'services/intl';
import { actionsMessages } from 'commonMessages';
import messages from './messages';
import './styles.scss';

const propTypes = {
  nodes: PropTypes.arrayOf(PropTypes.object).isRequired,
  selectboxOptions: PropTypes.arrayOf(PropTypes.object).isRequired,
  onChange: PropTypes.func.isRequired,
  loadTags: PropTypes.func.isRequired,
  loadTagsTree: PropTypes.func.isRequired,
  loadAllTagsTree: PropTypes.func.isRequired,
  locale: PropTypes.string.isRequired,

  selectboxValue: PropTypes.arrayOf(PropTypes.object),
  userCreatedTags: PropTypes.array,
  checkedIds: PropTypes.arrayOf(PropTypes.number),
  allowCreate: PropTypes.bool,
  showSelectboxValues: PropTypes.bool,
  showUnpublished: PropTypes.bool,
  autoSelectChildren: PropTypes.bool,
  selectProps: PropTypes.object,
  disabled: PropTypes.bool,
  disableChildrenTags: PropTypes.bool,
  maxSelectedTags: PropTypes.number,
  customTagsTree: PropTypes.PropTypes.arrayOf(PropTypes.object),
  isDesktop: PropTypes.bool,
};

const defaultProps = {
  selectboxValue: [],
  checkedIds: [],
  userCreatedTags: [],
  allowCreate: false,
  showSelectboxValues: false,
  showUnpublished: false,
  autoSelectChildren: false,
  selectProps: null,
  disabled: false,
  disableChildrenTags: false,
  maxSelectedTags: Infinity,
  customTagsTree: null,
  isDesktop: false,
};

export class TagsCheckboxTree extends React.PureComponent {
  constructor(props) {
    super(props);

    this.state = {
      expanded: [],
      isLoading: true,
    };
  }

  UNSAFE_componentWillMount() {
    if (_.isEmpty(this.props.nodes) || this.props.showUnpublished) {
      const loadTagsTreePromise = this.props.showUnpublished
        ? this.props.loadAllTagsTree()
        : this.props.loadTagsTree();

      Promise.all([this.props.loadTags(), loadTagsTreePromise]).then(() => {
        this.setState({
          isLoading: false,
        });
      });
    } else {
      this.setState({
        isLoading: false,
      });
    }
  }

  handleExpand = expanded => {
    this.setState({
      expanded,
    });
  };

  handleSelectChange = options => {
    const {
      checkedIds,
      onChange,
      showSelectboxValues,
      autoSelectChildren,
      maxSelectedTags,
    } = this.props;
    const { expanded } = this.state;
    const finalOptions = _.isArray(options) ? options : [options];
    const { apiTags = [], userTags = [] } = _.groupBy(finalOptions, 'source');
    const isMaxSelectedTags = _.size(checkedIds) >= maxSelectedTags;

    if (isMaxSelectedTags && _.size(finalOptions) > _.size(checkedIds)) return;

    const { nextChecked, nextExpanded } = apiTags.reduce(
      (acc, option) => {
        const value = _.toNumber(option.value);
        const parentId = _.has(option, 'data.parentId')
          ? _.toNumber(_.get(option, 'data.parentId'))
          : null;

        if (showSelectboxValues || !acc.nextChecked.includes(value)) {
          if (
            !autoSelectChildren ||
            !option.isRoot ||
            _.isEmpty(option.childrenIds)
          ) {
            acc.nextChecked = [...acc.nextChecked, value];
          }

          if (autoSelectChildren) {
            acc.nextChecked = [...acc.nextChecked, ...option.childrenIds];
          }
        }

        if (parentId && !acc.nextExpanded.includes(parentId)) {
          acc.nextExpanded = [...acc.nextExpanded, parentId];
        }

        return acc;
      },
      {
        nextChecked: showSelectboxValues ? [] : checkedIds,
        nextExpanded: expanded,
      },
    );

    onChange([...nextChecked, ...userTags]);
    this.handleExpand(nextExpanded);
  };

  handleTreeNodeCheck = values => {
    const {
      userCreatedTags,
      onChange,
      checkedIds,
      maxSelectedTags,
    } = this.props;
    const isMaxSelectedTags = _.size(checkedIds) >= maxSelectedTags;

    if (isMaxSelectedTags && _.size(values) > _.size(checkedIds)) return;

    onChange([...values, ...userCreatedTags]);
  };

  newOptionCreator = ({ label, labelKey, valueKey }) => {
    const { locale } = this.props;
    return {
      [labelKey]: label,
      [valueKey]: label,
      childrenIds: [],
      source: 'userTags',
      data: {
        title: { [locale]: label },
      },
    };
  };

  selectPromptTextCreator = label => (
    <FormattedMessage {...actionsMessages.createTag} values={{ label }} />
  );

  renderSelectbox() {
    const {
      selectboxOptions,
      selectboxValue,
      allowCreate,
      showSelectboxValues,
      disabled,
      selectProps,
      disableChildrenTags,
      isDesktop,
    } = this.props;

    const selectValue = showSelectboxValues ? selectboxValue : null;
    const selectNewOptionCreator = allowCreate ? this.newOptionCreator : null;
    const placeholderMsg = allowCreate
      ? actionsMessages.selectTagsOrCreateNew
      : actionsMessages.selectTags;
    const selectPlaceholder = <FormattedMessage {...placeholderMsg} />;
    const finalSelectboxOptions = disableChildrenTags
      ? selectboxOptions.filter(option => option.isRoot)
      : selectboxOptions;

    return isDesktop ? (
      <Select
        {...selectProps}
        name="tags-checkbox-tree-select"
        value={selectValue}
        options={finalSelectboxOptions}
        onChange={this.handleSelectChange}
        placeholder={selectPlaceholder}
        newOptionCreator={selectNewOptionCreator}
        promptTextCreator={this.selectPromptTextCreator}
        creatable={allowCreate}
        scrollMenuIntoView={false}
        disabled={disabled}
        multi
      />
    ) : (
      <EvtSelectbox
        {...selectProps}
        titleIntl={placeholderMsg}
        options={finalSelectboxOptions}
        selected={[]}
        onSelect={this.handleSelectChange}
        onUnselect={() => {}}
        onBlur={() => {}}
        searchKeys={['label', 'value']}
        getOptionValue={option => option.id}
        getOptionLabel={option => option.label}
        showOptionCheckbox={false}
        initialVisibleOptionsCount={Infinity}
      />
    );
  }

  render() {
    const { isLoading } = this.state;
    const {
      nodes,
      checkedIds,
      autoSelectChildren,
      disabled,
      disableChildrenTags,
      maxSelectedTags,
    } = this.props;

    const showLimitCaption = maxSelectedTags !== Infinity;

    return isLoading ? (
      <ComponentLoading />
    ) : (
      <div>
        {showLimitCaption && (
          <p styleName="limit-caption">
            <FormattedMessage
              {...messages.limitCaption}
              values={{
                limit: maxSelectedTags,
              }}
            />
          </p>
        )}

        {this.renderSelectbox()}

        <div style={{ marginBottom: 16 }} />

        <Tree
          valueKey="id"
          labelKey="title"
          nodes={nodes}
          checked={checkedIds}
          expanded={this.state.expanded}
          onCheck={this.handleTreeNodeCheck}
          onExpand={this.handleExpand}
          autoSelectChildren={autoSelectChildren}
          disabled={disabled}
          disableChildrenTags={disableChildrenTags}
        />
      </div>
    );
  }
}

TagsCheckboxTree.propTypes = propTypes;
TagsCheckboxTree.defaultProps = defaultProps;

const selectLocale = makeSelectLocale();
const selectUserLanguages = makeSelectUserLanguages();
const selectFinalUserLanguages = createSelector(
  selectLocale,
  selectUserLanguages,
  (interfaceLocale, userLanguages = []) => [
    interfaceLocale,
    ..._.without(userLanguages, interfaceLocale),
  ],
);
const selectTagsTree = makeSelectTagsTree();
const selectTagsFromTree = createSelector(selectTagsTree, tree => {
  const tagsArray = _.flatMap(
    tree,
    node => (_.isArray(node.children) ? [node, ...node.children] : node),
  );

  return _.keyBy(tagsArray, 'id');
});

const makeSelectboxOptionFromTag = (languages, tag, tagsTree) => {
  const getParentName = parent =>
    _.get(parent.title, getTranslateKey(parent.title, languages), '');
  const parent = _.find(tagsTree, { id: tag.parentId });
  const parentName = parent && getParentName(parent);

  const titleTranslateKey = getTranslateKey(tag.title, languages);
  const tagTitle = _.get(tag.title, titleTranslateKey, '');
  const label = parent ? `${tagTitle} (${parentName})` : tagTitle;
  const value = tag.id;
  const childrenIds = _.isArray(tag.children) ? _.map(tag.children, 'id') : [];
  return {
    id: tag.id,
    source: 'apiTags',
    label,
    title: label,
    value,
    childrenIds,
    data: tag,
  };
};

const optionIsSelected = (checkedIds, option) => {
  const checkedIdsIncludes = id => checkedIds.includes(id);
  const childrenIds = _.get(option, 'childrenIds', []);
  const childrenIdsNotEmpty = !_.isEmpty(childrenIds);

  return _.some([
    checkedIdsIncludes(option.id),
    childrenIdsNotEmpty && _.every(childrenIds, checkedIdsIncludes),
  ]);
};

const userCreatedTagsSelector = (state, props) =>
  props.checked.filter(_.isObject);

const checkedIdsSelector = createSelector(
  (state, props) => _.get(props, 'checked', []),
  checked => _.filter(checked, o => !_.isObject(o)).map(_.toNumber),
);

const checkedTagsSelector = createSelector(
  checkedIdsSelector,
  selectTagsFromTree,
  (checked, tags) => _.pick(tags, checked),
);

const selectboxValueSelector = createSelector(
  checkedTagsSelector,
  userCreatedTagsSelector,
  selectFinalUserLanguages,
  (tags, userCreatedTags, languages) => {
    const options = _.map(tags, tag =>
      makeSelectboxOptionFromTag(languages, tag),
    );
    return [...options, ...userCreatedTags];
  },
);

const selectboxOptionsSelector = createSelector(
  (state, props) => _.get(props, 'showUnpublished', false),
  (state, props) => _.get(props, 'customTagsTree', null),
  checkedIdsSelector,
  selectTagsTree,
  selectFinalUserLanguages,
  (showUnpublished, customTagsTree, checkedIds, tagsTree, languages) => {
    const finalTagsTree = customTagsTree || tagsTree;
    const makeOption = tag =>
      makeSelectboxOptionFromTag(languages, tag, finalTagsTree);
    return _.flatMapDeep(finalTagsTree, tag => {
      const children = _.flatMapDeep(tag.children, makeOption);
      return [
        {
          ...makeOption(tag),
          isRoot: true,
        },
        ...children,
      ];
    })
      .filter(option => {
        const isNotSelected = !optionIsSelected(checkedIds, option);
        const isPublished = _.get(option, 'data.published', false);

        if (showUnpublished) return isNotSelected;

        return isNotSelected && isPublished;
      })
      .sort((a, b) => {
        const aLabel = a.label.toUpperCase();
        const bLabel = b.label.toUpperCase();
        if (aLabel > bLabel) return 1;
        if (aLabel < bLabel) return -1;
        return 0;
      });
  },
);

function mapStateToProps(state, props) {
  const hideUnpublished = !_.get(props, 'showUnpublished', false);
  const customTagsTree = _.get(props, 'customTagsTree', null);

  let nodes = customTagsTree || selectTagsTree(state, props);

  if (hideUnpublished) {
    nodes = _.filter(nodes, 'published');
  }

  return {
    locale: selectLocale(state),
    nodes,
    userCreatedTags: userCreatedTagsSelector(state, props),
    checkedIds: checkedIdsSelector(state, props),
    selectboxOptions: selectboxOptionsSelector(state, props),
    selectboxValue: selectboxValueSelector(state, props),
  };
}

function mapDispatchToProps(dispatch) {
  return {
    loadTagsTree: () => dispatch(loadTagsTree()),
    loadAllTagsTree: () => dispatch(loadAllTagsTree()),
    loadTags: () => dispatch(tagActions.load()),
  };
}

export default compose(
  withViewport({
    createProps: viewport => ({ isDesktop: viewport.isDesktop }),
  }),
  connect(mapStateToProps, mapDispatchToProps),
)(TagsCheckboxTree);
