/**
 * OrganiserContacts
 */

import PropTypes from 'prop-types';

import React from 'react';
import _ from 'lodash';
import shortId from 'shortid';
import cx from 'classnames';

import Icon from 'components/Icon';
import Truncated from 'components/Truncated';
import TruncatedContactsBtn from 'components/TruncatedContactsBtn';
import ContactPageLink from 'components/ContactPageLink';
import { getPhoneTruncateLength } from 'utils/phoneTruncate';
import styles from './styles.scss';

const propTypes = {
  urls: PropTypes.arrayOf(PropTypes.object),
  contacts: PropTypes.arrayOf(PropTypes.object),
};

const defaultProps = {
  urls: [],
  contacts: [],
};

class OrganiserContacts extends React.PureComponent {
  constructor(props) {
    super(props);

    this.state = {
      show: {},
    };
  }

  handlePhones(contactId) {
    this.setState(prevState => ({
      show: {
        ...prevState.show,
        [contactId]: {
          ..._.get(prevState.show, contactId, {}),
          phones: true,
        },
      },
    }));
  }

  handleEmails(contactId) {
    this.setState(prevState => ({
      show: {
        ...prevState.show,
        [contactId]: {
          ..._.get(prevState.show, contactId, {}),
          emails: true,
        },
      },
    }));
  }

  render() {
    const { urls, contacts } = this.props;

    return (
      <div styleName="container">
        {!_.isEmpty(urls) && (
          <div styleName="block">
            {urls.map(({ title, url, type }) => (
              <ContactPageLink
                key={url}
                className="contact contact--wo-padding-left"
                url={url}
                title={title}
                type={type}
              />
            ))}
          </div>
        )}

        {!_.isEmpty(contacts) && (
          <div>
            {contacts.map(({ title, emails, phones, languages, id }) => (
              <div styleName="block" key={shortId.generate()}>
                {title && (
                  <div styleName="contact">
                    <Icon
                      name="user"
                      fontSize="20px"
                      color="green"
                      containerClassName={styles.contact__icon}
                    />
                    {title}
                    {!_.isEmpty(languages) && (
                      <span styleName="contact__langs">
                        {' '}
                        ({languages.join(', ')})
                      </span>
                    )}
                  </div>
                )}

                {!_.isEmpty(emails) && (
                  <div styleName="contact">
                    <Icon
                      name="mail"
                      fontSize="16px"
                      color="green"
                      containerClassName={styles.contact__icon}
                      className={styles.mail_icon}
                    />
                    <div styleName="contact__inner">
                      {emails.map((email, i) => {
                        const truncLen = Math.min(
                          8,
                          email.split('@')[0].length,
                        );
                        const isNotLast = i < emails.length - 1;
                        const styleName = cx('contact__item', {
                          'contact__item--wide': isNotLast,
                        });
                        return (
                          <div key={email} styleName={styleName}>
                            <Truncated
                              component="a"
                              componentProps={{
                                target: '_blank',
                                href: `mailto:${email}`,
                              }}
                              truncateLength={truncLen}
                              show={_.get(
                                this.state,
                                ['show', id, 'emails'],
                                false,
                              )}
                            >
                              {email}
                            </Truncated>
                          </div>
                        );
                      })}

                      <TruncatedContactsBtn
                        onClick={() => this.handleEmails(id)}
                        show={_.get(this.state, ['show', id, 'emails'], false)}
                      />
                    </div>
                  </div>
                )}

                {!_.isEmpty(phones) && (
                  <div styleName="contact">
                    <Icon
                      name="phone"
                      fontSize="18px"
                      color="green"
                      containerClassName={styles.contact__icon}
                      className={styles.phone_icon}
                    />
                    <div styleName="contact__inner">
                      {phones.map((phone, i) => {
                        const truncLen = getPhoneTruncateLength(phone);
                        const isNotLast = i < phones.length - 1;
                        const styleName = cx('contact__item', {
                          'contact__item--wide': isNotLast,
                        });
                        return (
                          <div key={phone} styleName={styleName}>
                            <Truncated
                              component="a"
                              componentProps={{
                                target: '_blank',
                                href: `tel:${phone}`,
                              }}
                              truncateLength={truncLen}
                              show={_.get(
                                this.state,
                                ['show', id, 'phones'],
                                false,
                              )}
                            >
                              {phone}
                            </Truncated>
                          </div>
                        );
                      })}

                      <TruncatedContactsBtn
                        onClick={() => this.handlePhones(id)}
                        show={_.get(this.state, ['show', id, 'phones'], false)}
                      />
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    );
  }
}

OrganiserContacts.propTypes = propTypes;
OrganiserContacts.defaultProps = defaultProps;

export default OrganiserContacts;
