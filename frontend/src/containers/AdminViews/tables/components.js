import React from 'react';
import PropTypes from 'prop-types';
import _ from 'lodash';
import shortId from 'shortid';

import Link from 'containers/Link';
import SimpleTooltip from 'components/SimpleTooltip';
import Translate from 'containers/Translate';
import { events as modalEvents } from 'containers/ModalProvider';
import './components.scss';

function UsersRenderer({ value }) {
  const users = _.get(value, 'users', []);
  const creator = _.get(value, ['creator', 'email'], null);
  const usersArr = _.isObject(users)
    ? Object.keys(users).map(key => users[key].email)
    : [];
  return (
    <div>
      {usersArr.map(user => {
        const fontWeight = user === creator ? 'bold' : 'normal';
        return (
          <div
            key={shortId.generate()}
            styleName="users-cell"
            style={{ fontWeight }}
          >
            {user}
          </div>
        );
      })}
    </div>
  );
}

UsersRenderer.propTypes = {
  value: PropTypes.object,
};

UsersRenderer.defaultProps = {
  value: {},
};

function PlacesRenderer({ value }) {
  return (
    <div>
      <Translate value={value.title} />
    </div>
  );
}

PlacesRenderer.propTypes = {
  value: PropTypes.object,
};

PlacesRenderer.defaultProps = {
  value: {},
};

function AddressRenderer({ value }) {
  const address = _.get(value, 'address', 'empty!');
  const editAddress = 'temp';
  return (
    <div>
      <Link to={editAddress} target="_blank">
        {address}
      </Link>
    </div>
  );
}

AddressRenderer.propTypes = {
  value: PropTypes.object,
};

AddressRenderer.defaultProps = {
  value: {},
};

class OrganisersRenderer extends React.Component {
  render() {
    const organisers = _.get(this.props, 'value');
    const organisersArr = _.isObject(organisers)
      ? Object.keys(organisers).map(key => organisers[key])
      : [];
    const rowId = shortId.generate();

    return (
      <div styleName="organisers-container">
        <span data-tip data-for={rowId}>
          {organisersArr.length > 1 ? (
            <span>
              <Translate value={organisersArr[0].title} />, ...
            </span>
          ) : (
            <Translate value={organisersArr[0].title} />
          )}
        </span>
        <SimpleTooltip
          id={rowId}
          className="organisers-tooltip"
          delayHide={1000}
          type="light"
          border
          place="bottom"
          multiline
        >
          {organisersArr.map(organiser => {
            return (
              <div key={shortId.generate()}>
                <Link to={`/organiser/${organiser.id}`} target="_blank">
                  <Translate value={organiser.title} />
                </Link>
              </div>
            );
          })}
        </SimpleTooltip>
      </div>
    );
  }
}

OrganisersRenderer.propTypes = {
  value: PropTypes.object,
};

OrganisersRenderer.defaultProps = {
  value: {},
};

function PlacesInAddressRenderer({ value }) {
  const placesArr = _.flatMap(value);
  return (
    <div>
      {placesArr.map(place => {
        return (
          <div key={shortId.generate()} styleName="places-list">
            <Link to={`/test`} target="_blank">
              <Translate value={place.title} />
            </Link>
          </div>
        );
      })}
    </div>
  );
}

PlacesInAddressRenderer.propTypes = {
  value: PropTypes.object,
};

PlacesInAddressRenderer.defaultProps = {
  value: {},
};

export {
  UsersRenderer,
  PlacesRenderer,
  AddressRenderer,
  OrganisersRenderer,
  PlacesInAddressRenderer,
};
