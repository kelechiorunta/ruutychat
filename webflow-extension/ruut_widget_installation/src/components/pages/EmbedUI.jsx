import React, { useEffect, useLayoutEffect, useRef } from 'react';

export default function EmbedUI() {
  const iframeRef = useRef(null);

  useLayoutEffect(() => {
    if (!iframeRef.current) return;

    const doc = iframeRef.current.contentDocument;
    doc.open();
    doc.write(`
      <!doctype html>
      <html lang="en">
        <head>
          <meta charset="UTF-8" />
          <title>RUUT SDK Test</title>
          <style>
            html, body {
              margin: 0;
              padding: 0;
              width: 100%;
              height: 100%;
              overflow: visible !important;
              display: flex;
              flex-direction: column;
              justify-content: flex-start;
              align-items: center;
              background: #f9f9f9;
            }

            h1 {
              font-family: sans-serif;
              font-size: 16px;
              color: #555;
              margin: 20px 0;
            }

            #cw-widget-holder, .woot-widget-holder {
              position: fixed !important;
              bottom: 0 !important;
              right: 0 !important;
              width: 100% !important;
              height: 100% !important;
              max-width: 100% !important;
              max-height: 100% !important;
              display: block !important;
              visibility: visible !important;
              opacity: 1 !important;
              z-index: 9999 !important;
            }

            iframe#chatwoot_live_chat_widget {
              width: 100% !important;
              height: 100% !important;
              border: none !important;
              opacity: 1 !important;
              visibility: visible !important;
            }
          </style>
        </head>
        <body>
          <h1>Testing Ruut Chat...</h1>
          <iframe
            src="https://app.ruut.chat/widget?website_token=Ru9k9gfFJemtgfgQFRabgJMF&amp;cw_conversation=eyJhbGciOiJIUzI1NiJ9.eyJzb3VyY2VfaWQiOiI5YTMyNTRjOC1hNGRkLTRlY2MtYTEyZi1iMzJlZDU3MjUyODgiLCJpbmJveF9pZCI6MjUwfQ.ck3BeYQU9BI-I3eZcd1aC5Ku2Hac8kF-OyCA8i2ps5o"
            allow="camera;microphone;fullscreen;display-capture;picture-in-picture;clipboard-write;"
            id="chatwoot_live_chat_widget"
            width="400"
            height="600"
            title="RUUT Chat Preview"
          ></iframe>

          <script>
            window.ruutSettings = {
              position: 'right',
              type: 'standard',
              launcherTitle: 'Chat with us'
            };

            (function (d, t) {
              var BASE_URL = 'https://app.ruut.chat';
              var g = d.createElement(t),
                s = d.getElementsByTagName(t)[0];
              g.src = BASE_URL + '/packs/js/sdk.js';
              g.defer = true;
              g.async = true;
              s.parentNode.insertBefore(g, s);

              g.onload = function () {
                console.log('[RUUT] ✅ SDK loaded');
                if (window.ruutSDK?.run) {
                  window.ruutSDK.run({
                    websiteToken: 'Ru9k9gfFJemtgfgQFRabgJMF',
                    baseUrl: BASE_URL
                  });
                  console.log('[RUUT] 🧩 run() executed');
                } else {
                  console.warn('[RUUT] ⚠️ SDK loaded but ruutSDK not found');
                }
              };
            })(document, 'script');
          </script>
        </body>
      </html>
    `);
    doc.close();
  }, []);

  return (
    <iframe
      ref={iframeRef}
      width="100%"
      height="700"
      title="Ruut Embed Preview"
      style={{
        border: 'none',
        borderRadius: '12px',
        boxShadow: '0 6px 24px rgba(0,0,0,0.15)',
        backgroundColor: '#fff'
      }}
    />
  );
}
