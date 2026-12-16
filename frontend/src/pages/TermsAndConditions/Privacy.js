/**
 * Privacy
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
import { privacyMessages } from './messages';
import './styles.scss';

const propTypes = {
  intl: intlShape.isRequired,
};

class Privacy extends React.PureComponent {
  renderMain() {
    const { intl: { formatMessage } } = this.props;
    const section4List = formatMessage(privacyMessages.section4List);
    const section4ListItems = section4List.split('|');

    return (
      <div styleName="container">
        <h1>
          <FormattedMessage {...privacyMessages.header} />
        </h1>

        <p>
          <FormattedMessage {...privacyMessages.section0Desc} />
        </p>

        <h2>
          <FormattedMessage {...privacyMessages.section1Title} />
        </h2>
        <p>
          <FormattedMessage {...privacyMessages.section1DescPart1} />
        </p>
        <p>
          <FormattedMessage {...privacyMessages.section1DescPart2} />
        </p>

        <h2>
          <FormattedMessage {...privacyMessages.section2Title} />
        </h2>
        <p>
          <FormattedMessage {...privacyMessages.section2Desc} />
        </p>

        <h2>
          <FormattedMessage {...privacyMessages.section3Title} />
        </h2>
        <p>
          <FormattedMessage {...privacyMessages.section3Desc} />
        </p>

        <h2>
          <FormattedMessage {...privacyMessages.section4Title} />
        </h2>
        <span>
          <FormattedMessage {...privacyMessages.section4Desc} />
        </span>
        <ul>
          {section4ListItems.map(item => (
            <li key={shortId.generate()}>{item}</li>
          ))}
        </ul>

        <h2>
          <FormattedMessage {...privacyMessages.section5Title} />
        </h2>
        <p>
          <FormattedMessage {...privacyMessages.section5DescPart1} />
        </p>
        <p>
          <FormattedMessage {...privacyMessages.section5DescPart2} />
        </p>

        <h2>
          <FormattedMessage {...privacyMessages.section6Title} />
        </h2>
        <p>
          <FormattedMessage {...privacyMessages.section6DescPart1} />
        </p>
        <p>
          <FormattedMessage {...privacyMessages.section6DescPart2} />
        </p>

        <h2>
          <FormattedMessage {...privacyMessages.section7Title} />
        </h2>
        <p>
          <FormattedMessage {...privacyMessages.section7DescPart1} />
        </p>
        <p>
          <FormattedMessage {...privacyMessages.section7DescPart2} />
        </p>

        <h2>
          <FormattedMessage {...privacyMessages.section8Title} />
        </h2>
        <p>
          <FormattedMessage {...privacyMessages.section8DescPart1} />
        </p>
        <p>
          <FormattedMessage {...privacyMessages.section8DescPart2} />
        </p>

        <h2>
          <FormattedMessage {...privacyMessages.section9Title} />
        </h2>
        <p>
          <FormattedMessage {...privacyMessages.section9DescPart1} />
        </p>
        <p>
          <FormattedMessage {...privacyMessages.section9DescPart2} />
        </p>

        <h2>
          <FormattedMessage {...privacyMessages.section10Title} />
        </h2>
        <p>
          <FormattedMessage {...privacyMessages.section10Desc} />
        </p>

        <h2>
          <FormattedMessage {...privacyMessages.section11Title} />
        </h2>
        <p>
          <FormattedHTMLMessage {...privacyMessages.section11Desc} />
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

Privacy.propTypes = propTypes;

export default injectIntl(Privacy);
