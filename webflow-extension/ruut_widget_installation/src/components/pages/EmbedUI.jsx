import React, { useEffect, useLayoutEffect } from 'react';

export default function EmbedUI() {
  useLayoutEffect(() => {
    window.ruutSettings = {
      position: 'right',
      type: 'standard',
      launcherTitle: 'Chat with us'
    };

    const BASE_URL = 'https://app.ruut.chat';
    const script = document.createElement('script');
    script.src = `${BASE_URL}/packs/js/sdk.js`;
    script.defer = true;
    script.async = true;
    script.onload = () => {
      console.log('[RUUT] SDK loaded');
      if (window.ruutSDK?.run) {
        window.ruutSDK.run({
          websiteToken: 'Ru9k9gfFJemtgfgQFRabgJMF',
          baseUrl: BASE_URL
        });
      }
    };
    document.body.appendChild(script);

    // return () => script.remove();
  }, []);

  return (
    <div
      id="ruut-container"
      style={{
        width: '100%',
        height: '100vh',
        backgroundColor: '#f9f9f9',
        textAlign: 'center',
        paddingTop: '40px'
      }}
    >
      <h1>Testing Ruut Chat...</h1>
      <iframe
        src="https://app.ruut.chat/widget?website_token=Ru9k9gfFJemtgfgQFRabgJMF&amp;cw_conversation=eyJhbGciOiJIUzI1NiJ9.eyJzb3VyY2VfaWQiOiI5YTMyNTRjOC1hNGRkLTRlY2MtYTEyZi1iMzJlZDU3MjUyODgiLCJpbmJveF9pZCI6MjUwfQ.ck3BeYQU9BI-I3eZcd1aC5Ku2Hac8kF-OyCA8i2ps5o"
        allow="camera;microphone;fullscreen;display-capture;picture-in-picture;clipboard-write;"
        id="chatwoot_live_chat_widget"
        width="400"
        height="600"
        title="RUUT Chat Preview"
      ></iframe>
      {/* <script>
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
    </script> */}
    </div>
  );
}
