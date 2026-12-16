import React from 'react';
import Document, { Head, Main, NextScript } from 'next/document';
import Helmet from 'react-helmet';
import { ServerStyleSheet } from 'styled-components';

import EvtConfig from 'core/evt-config';
import getSpriteHtml from '../src/icons';
import injectBaseGlobalStyles from '../src/styles/injectBaseGlobalStyles';

injectBaseGlobalStyles();

const spriteHtml = getSpriteHtml();

export default class EvtDocument extends Document {
  static getInitialProps({ renderPage, req }) {
    const sheet = new ServerStyleSheet();
    const page = renderPage(App => props =>
      sheet.collectStyles(<App {...props} />),
    );
    const styleTags = sheet.getStyleElement();

    return {
      ...page,
      styleTags,
      locale: req.locale,
      localeDataScript: req.localeDataScript,
      helmet: Helmet.renderStatic(),
    };
  }

  // should render on <html>
  get helmetHtmlAttrComponents() {
    const {
      // exclude className because it override webfontloader classes
      className, // eslint-disable-line no-unused-vars
      ...attrs
    } = this.props.helmet.htmlAttributes.toComponent();
    return attrs;
  }

  // should render on <body>
  get helmetBodyAttrComponents() {
    return this.props.helmet.bodyAttributes.toComponent();
  }

  // should render on <head>
  get helmetHeadComponents() {
    return Object.keys(this.props.helmet)
      .filter(el => el !== 'htmlAttributes' && el !== 'bodyAttributes')
      .map(el => this.props.helmet[el].toComponent());
  }

  get helmetJsx() {
    return (
      <Helmet
        title="Eventify life"
        htmlAttributes={{ lang: this.props.locale }}
      />
    );
  }

  render() {
    return (
      <html {...this.helmetHtmlAttrComponents}>
        <Head>
          {this.helmetJsx}
          {this.helmetHeadComponents}

          <meta
            name="viewport"
            content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=0"
          />

          <meta name="mobile-web-app-capable" content="yes" />
          <meta name="theme-color" content="#169688" />
          <meta name="msapplication-TileColor" content="#169688" />

          <meta property="fb:app_id" content={EvtConfig.facebook.oauthAppId} />

          <link
            rel="icon"
            type="image/x-icon"
            href={EvtConfig.addAssetPrefix('/favicon.ico')}
          />
          <link
            rel="apple-touch-icon"
            sizes="180x180"
            href={EvtConfig.addAssetPrefix('/apple-touch-icon.png')}
          />
          <link
            rel="icon"
            type="image/png"
            sizes="32x32"
            href={EvtConfig.addAssetPrefix('/favicon-32x32.png')}
          />
          <link
            rel="icon"
            type="image/png"
            sizes="16x16"
            href={EvtConfig.addAssetPrefix('/favicon-16x16.png')}
          />
          <link
            rel="mask-icon"
            href={EvtConfig.addAssetPrefix('/safari-pinned-tab.svg')}
            color="#169688"
          />
          <link rel="manifest" href={EvtConfig.addAssetPrefix('/manifest.json')} />

          {this.props.styleTags}

          <link
            rel="stylesheet"
            href={EvtConfig.addAssetPrefix('/_next/static/style.css')}
          />

          {/* Global site tag (gtag.js) - Google Analytics */}
          {process.env.NODE_ENV === 'production' && (
            <script
              async
              src="https://www.googletagmanager.com/gtag/js?id=AW-856731925"
            />
          )}
          {process.env.NODE_ENV === 'production' && (
            <script
              dangerouslySetInnerHTML={{
                __html: `
            window.dataLayer = window.dataLayer || [];
            function gtag(){dataLayer.push(arguments);}
            gtag('js', new Date());
            gtag('config', 'AW-856731925');
            gtag('event', 'conversion', {'send_to':'AW-856731925/T2n1CKCXqYEBEJXiwpgD'});
          `,
              }}
            />
          )}
        </Head>
        <body {...this.helmetBodyAttrComponents}>
          <span
            aria-hidden="true"
            dangerouslySetInnerHTML={{ __html: spriteHtml }}
            style={{ position: 'absolute', width: 0, height: 0 }}
          />

          {/* Facebook pixel */}
          {process.env.NODE_ENV === 'production' && (
            <script
              dangerouslySetInnerHTML={{
                __html: `
            !function(f,b,e,v,n,t,s)
             {if(f.fbq)return;n=f.fbq=function(){n.callMethod?
             n.callMethod.apply(n,arguments):n.queue.push(arguments)};
             if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';
             n.queue=[];t=b.createElement(e);t.async=!0;
             t.src=v;s=b.getElementsByTagName(e)[0];
             s.parentNode.insertBefore(t,s)}(window, document,'script',
             'https://connect.facebook.net/en_US/fbevents.js');
             fbq('init', '2088292431390067');
             fbq('track', 'PageView');
          `,
              }}
            />
          )}
          {process.env.NODE_ENV === 'production' && (
            <noscript>
              <img
                height="1"
                width="1"
                style={{ display: 'none' }}
                src="https://www.facebook.com/tr?id=2088292431390067&ev=PageView&noscript=1"
              />
            </noscript>
          )}

          {/* Webfont loader */}
          <script
            dangerouslySetInnerHTML={{
              __html: `
          WebFontConfig = {
            google: {
              families: ['Open Sans:300,400,600,700:cyrillic,latin', 'Roboto:400,500,600']
            }
          };

          (function(d) {
            var wf = d.createElement('script'), s = d.scripts[0];
            wf.src = 'https://ajax.googleapis.com/ajax/libs/webfont/1.6.26/webfont.js';
            wf.async = true;
            s.parentNode.insertBefore(wf, s);
          })(document);
          `,
            }}
          />

          <Main />

          <script
            dangerouslySetInnerHTML={{
              __html: this.props.localeDataScript,
            }}
          />
          <NextScript />

          {/* HubSpot */}
          <script
            type="text/javascript"
            id="hs-script-loader"
            src="https://js.hs-scripts.com/4217204.js"
            async
            defer
          />
        </body>
      </html>
    );
  }
}
