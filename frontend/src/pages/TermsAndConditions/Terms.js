/**
 * Terms
 */

import PropTypes from 'prop-types';
import React from 'react';
import {
  FormattedMessage,
  FormattedHTMLMessage,
  injectIntl,
  intlShape,
} from 'react-intl';
import shortId from 'shortid';

import { Grid } from 'components/Grid';
import { termsMessages } from './messages';
import './styles.scss';

const propTypes = {
  intl: intlShape.isRequired,
};

class Terms extends React.PureComponent {
  renderMain() {
    const { intl: { formatMessage } } = this.props;
    const section3List = formatMessage(termsMessages.section3List);
    const section3ListItems = section3List.split('|');
    const section4List = formatMessage(termsMessages.section4List);
    const section4ListItems = section4List.split('|');
    const section5List = formatMessage(termsMessages.section5List);
    const section5ListItems = section5List.split('|');

    return (
      <div styleName="container">
        <h1>
          <FormattedMessage {...termsMessages.header} />
        </h1>

        <h2>
          <FormattedMessage {...termsMessages.section1Title} />
        </h2>
        <p>
          <FormattedMessage {...termsMessages.section1DescPart1} />
        </p>
        <p>
          <FormattedMessage {...termsMessages.section1DescPart2} />
        </p>
        <p>
          <FormattedMessage {...termsMessages.section1DescPart3} />
        </p>
        <p>
          <FormattedMessage {...termsMessages.section1DescPart4} />
        </p>
        <p>
          <FormattedMessage {...termsMessages.section1DescPart5} />
        </p>
        <p>
          <FormattedMessage {...termsMessages.section1DescPart6} />
        </p>
        <p>
          <FormattedMessage {...termsMessages.section1DescPart7} />
        </p>

        <h2>
          <FormattedMessage {...termsMessages.section2Title} />
        </h2>
        <p>
          <FormattedMessage {...termsMessages.section2Desc} />
        </p>

        <h2>
          <FormattedMessage {...termsMessages.section3Title} />
        </h2>
        <p>
          <FormattedMessage {...termsMessages.section3DescPart1} />
        </p>
        <span>
          <FormattedMessage {...termsMessages.section3DescPart2} />
        </span>
        <ul>
          {section3ListItems.map(item => (
            <li key={shortId.generate()}>{item}</li>
          ))}
        </ul>
        <p>
          <FormattedMessage {...termsMessages.section3DescPart3} />
        </p>
        <p>
          <FormattedMessage {...termsMessages.section3DescPart4} />
        </p>
        <p>
          <FormattedMessage {...termsMessages.section3DescPart5} />
        </p>
        <p>
          <FormattedMessage {...termsMessages.section3DescPart6} />
        </p>
        <p>
          <FormattedMessage {...termsMessages.section3DescPart7} />
        </p>
        <p>
          <FormattedMessage {...termsMessages.section3DescPart8} />
        </p>

        <h2>
          <FormattedMessage {...termsMessages.section4Title} />
        </h2>
        <span>
          <FormattedMessage {...termsMessages.section4DescPart1} />
        </span>
        <ul>
          {section4ListItems.map(item => (
            <li key={shortId.generate()}>{item}</li>
          ))}
        </ul>
        <p>
          <FormattedMessage {...termsMessages.section4DescPart2} />
        </p>

        <h2>
          <FormattedMessage {...termsMessages.section5Title} />
        </h2>
        <p>
          <FormattedMessage {...termsMessages.section5DescPart1} />
        </p>
        <span>
          <FormattedMessage {...termsMessages.section5DescPart2} />
        </span>
        <ul>
          {section5ListItems.map(item => (
            <li key={shortId.generate()}>{item}</li>
          ))}
        </ul>
        <p>
          <FormattedHTMLMessage {...termsMessages.section5DescPart3} />
        </p>

        <h2>
          <FormattedMessage {...termsMessages.section6Title} />
        </h2>
        <p>
          <FormattedMessage {...termsMessages.section6DescPart1} />
        </p>
        <p>
          <FormattedMessage {...termsMessages.section6DescPart2} />
        </p>
        <p>
          <FormattedMessage {...termsMessages.section6DescPart3} />
        </p>

        <h2>
          <FormattedMessage {...termsMessages.section7Title} />
        </h2>
        <p>
          <FormattedMessage {...termsMessages.section7DescPart1} />
        </p>
        <p>
          <FormattedMessage {...termsMessages.section7DescPart2} />
        </p>
        <p>
          <FormattedMessage {...termsMessages.section7DescPart3} />
        </p>
        <p>
          <FormattedMessage {...termsMessages.section7DescPart4} />
        </p>

        <h2>
          <FormattedMessage {...termsMessages.section8Title} />
        </h2>
        <p>
          <FormattedMessage {...termsMessages.section8DescPart1} />
        </p>
        <p>
          <FormattedMessage {...termsMessages.section8DescPart2} />
        </p>
        <p>
          <FormattedMessage {...termsMessages.section8DescPart3} />
        </p>
        <p>
          <FormattedMessage {...termsMessages.section8DescPart4} />
        </p>
        <p>
          <FormattedMessage {...termsMessages.section8DescPart5} />
        </p>

        <h2>
          <FormattedMessage {...termsMessages.section9Title} />
        </h2>
        <p>
          <FormattedMessage {...termsMessages.section9DescPart1} />
        </p>
        <p>
          <FormattedMessage {...termsMessages.section9DescPart2} />
        </p>
        <p>
          <FormattedMessage {...termsMessages.section9DescPart3} />
        </p>
        <p>
          <FormattedMessage {...termsMessages.section9DescPart4} />
        </p>
        <p>
          <FormattedMessage {...termsMessages.section9DescPart5} />
        </p>
        <p>
          <FormattedMessage {...termsMessages.section9DescPart6} />
        </p>
      </div>
    );
  }

  render() {
    return (
      <Grid maxWidth={1128} wide>
        {this.renderMain()}
      </Grid>
    );
  }
}

Terms.propTypes = propTypes;

export default injectIntl(Terms);
