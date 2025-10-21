import React, { useEffect, useLayoutEffect } from 'react';

export default function EmbedUI() {
  useLayoutEffect(() => {
    window.ruutSettings = {
      position: 'right',
      type: 'standard',
      launcherTitle: 'Chat with us'
    };

    const BASE_URL = 'https://ruutchatty.vercel.app/webflow/api/proxy'; //'https://app.ruut.chat';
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
    </div>
  );
}
