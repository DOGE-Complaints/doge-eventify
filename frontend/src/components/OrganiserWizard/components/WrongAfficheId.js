import React from 'react';
import PropTypes from 'prop-types';
import { FormattedMessage } from 'react-intl';

import Button from 'components/Button';

import { wrongAfficheId } from '../messages';
import '../styles.scss';

function WrongAfficheId({ onButtonClick }) {
  return (
    <div>
      <p>
        <FormattedMessage {...wrongAfficheId.caption} />
      </p>

      <div styleName="form-buttons">
        <div styleName="form-buttons__col">
          <Button type="success" onClick={onButtonClick} wide>
            <FormattedMessage {...wrongAfficheId.buttonLabel} />
          </Button>
        </div>
      </div>
    </div>
  );
}

WrongAfficheId.propTypes = {
  onButtonClick: PropTypes.func.isRequired,
};

WrongAfficheId.defaultProps = {};

export default WrongAfficheId;
