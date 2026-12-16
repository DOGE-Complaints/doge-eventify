/**
 *
 * QaToolbar
 */

import PropTypes from 'prop-types';
import React from 'react';
import R from 'ramda';

import EvtConfig from 'core/evt-config';

const downloadAsFile = (data, filename, mime) => {
  const blob = new Blob([data], { type: mime || 'application/octet-stream' });
  if (typeof window.navigator.msSaveBlob !== 'undefined') {
    // IE workaround for "HTML7007: One or more blob URLs were
    // revoked by closing the blob for which they were created.
    // These URLs will no longer resolve as the data backing
    // the URL has been freed."
    window.navigator.msSaveBlob(blob, filename);
  } else {
    const blobURL = window.URL.createObjectURL(blob);
    const tempLink = document.createElement('a');
    tempLink.style.display = 'none';
    tempLink.href = blobURL;
    tempLink.setAttribute('download', filename);
    tempLink.setAttribute('target', '_blank');
    document.body.appendChild(tempLink);
    tempLink.click();
    document.body.removeChild(tempLink);
    window.URL.revokeObjectURL(blobURL);
  }
};

const padNumber = (num, len = 2) => `${num}`.padStart(len, '0');

const getFilename = () => {
  const now = new Date();
  const prefix = `evt-app-state-${EvtConfig.stage.raw}`;
  const time = `${padNumber(now.getHours())}:${padNumber(now.getMinutes())}`;
  const date = `${padNumber(now.getDate())}-${padNumber(now.getMonth())}`;

  return `${prefix}_${time}_${date}.json`;
};

const style = {
  position: 'fixed',
  right: 16,
  bottom: 0,
  border: '1px solid #dcdcdc',
  borderBottom: 0,
  background: '#fff',
  color: '#484848',
  fontSize: 16,
  zIndex: 9999,
  maxWidth: '80%',
  padding: '10px 16px 8px',
  transition: '0.22s transform ease, 0.22s opacity ease',
};

const omitExtraData = R.omit(['eventsView', 'entities', 'api']);

export class QaToolbar extends React.PureComponent {
  constructor(props, context) {
    super(props, context);

    this.state = {
      show: false,
      downloadFull: true,
    };
  }

  getAppState = () => {
    const { downloadFull } = this.state;
    const reduxState = this.context.store.getState();

    return {
      env: EvtConfig.rawEnv,
      stage: EvtConfig.stage,
      ...(downloadFull ? reduxState : omitExtraData(reduxState)),
    };
  };

  handleDownloadStateBtnClick = e => {
    e.preventDefault();

    downloadAsFile(
      JSON.stringify(this.getAppState(), 0, 2),
      getFilename(),
      'application/json',
    );
  };

  handleCheckboxChange = e => {
    this.setState({
      downloadFull: e.target.checked,
    });
  };

  handleMouseMove = () => {
    if (!this.state.show) {
      this.setState({
        show: true,
      });
    }
  };

  handleMouseLeave = () => {
    this.setState({
      show: false,
    });
  };

  render() {
    return (
      <div
        onMouseMove={this.handleMouseMove}
        onMouseLeave={this.handleMouseLeave}
        style={{
          ...style,
          opacity: this.state.show ? 1 : 0.32,
          transitionDelay: this.state.show ? '0s' : '0.3s',
          transform: this.state.show
            ? 'translate3d(0,0,0)'
            : 'translate3d(0,70%,0)',
        }}
      >
        <div
          style={{
            color: '#aaa',
            fontSize: 16,
            fontWeight: 600,
            transition: '0.22s transform ease',
            transitionDelay: this.state.show ? '0s' : '0.3s',
            transform: this.state.show
              ? 'translate3d(0,0,0)'
              : 'translate3d(0,-8px,0)',
          }}
        >
          QA toolbar
        </div>
        <button
          onClick={this.handleDownloadStateBtnClick}
          style={{
            padding: '12px 0',
            color: '#169688',
            marginRight: 12,
            userSelect: 'none',
          }}
        >
          Download state
        </button>
        <label
          htmlFor="downloadFullAppState"
          style={{
            color: '#484848',
            opacity: this.state.downloadFull ? '1' : '0.32',
            transition: '0.17s opacity ease',
            userSelect: 'none',
          }}
        >
          <input
            type="checkbox"
            id="downloadFullAppState"
            name="downloadFullAppState"
            label="Full"
            onChange={this.handleCheckboxChange}
            checked={this.state.downloadFull}
            style={{ marginRight: 4 }}
          />
          <span>All</span>
        </label>
      </div>
    );
  }
}

QaToolbar.propTypes = {};
QaToolbar.contextTypes = {
  store: PropTypes.object.isRequired,
};

export default QaToolbar;
