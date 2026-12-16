/**
 * FormatCheckboxes
 */

import PropTypes from 'prop-types';

import React from 'react';
import _ from 'lodash';

import Checkbox from 'components/Checkbox';
import { withTranslate } from 'containers/Translate';
import withFormats from 'containers/Formats';
import styles from './styles.scss';

function FormatCheckboxes({
  customFormatsTree,
  formatsTree,
  translate,
  checked,
  onChange,
}) {
  const finalFormatsTree = customFormatsTree || formatsTree;

  return (
    <div styleName="container">
      {finalFormatsTree.map(formatGroup => {
        const groupName = `filterFormat_${formatGroup.id}`;
        const formats = _.get(formatGroup, 'children');
        const value = _.map(checked, v => _.toNumber(v));
        const groupChecked = formats.every(f => value.includes(f.id));
        const groupIndeterminate = formats.some(f => value.includes(f.id));
        const formatsIds = _.map(formats, 'id');
        const groupOnChange = e => {
          const checked = e.target.checked;
          let newValue;
          if (checked) {
            newValue = _.uniq([...value, ...formatsIds]);
          } else {
            newValue = value.filter(f => !formatsIds.includes(f));
          }
          onChange(newValue);
        };

        return (
          <div key={groupName} styleName="group">
            <Checkbox
              name={groupName}
              checked={groupChecked}
              indeterminate={groupIndeterminate}
              onChange={groupOnChange}
              label={translate(formatGroup.title)}
              labelClass={styles['group__label']}
            />
            <div styleName="group__checkboxes">
              {formats.map(format => {
                const formatName = `filterFormat_${format.id}`;
                const formatChecked = value.includes(format.id);
                const formatOnChange = e => {
                  const checked = e.target.checked;
                  const newValue = checked
                    ? [...value, format.id]
                    : value.filter(f => f !== format.id);
                  onChange(newValue);
                };

                return (
                  <div styleName="group__checkboxes__item" key={format.id}>
                    <Checkbox
                      name={formatName}
                      checked={formatChecked}
                      onChange={formatOnChange}
                      label={translate(format.title)}
                      labelClass={styles['group__checkboxes__item__label']}
                    />
                  </div>
                );
              })}
            </div>
          </div>
        );
      })}
    </div>
  );
}

FormatCheckboxes.propTypes = {
  translate: PropTypes.func.isRequired,
  onChange: PropTypes.func.isRequired,

  checked: PropTypes.array,
  formatsTree: PropTypes.array,
  customFormatsTree: PropTypes.array,
};
FormatCheckboxes.defaultProps = {
  checked: [],
  formatsTree: [],
  customFormatsTree: null,
};

export default withTranslate(withFormats(FormatCheckboxes));
