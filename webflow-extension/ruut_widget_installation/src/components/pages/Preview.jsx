import React, { useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import { Modal, Button } from 'react-bootstrap';
import { useParams } from 'react-router-dom';

function Preview({ isOpen, onClose }) {
  const iframeRef = useRef(null);
  const { id } = useParams();

  // useEffect(() => {
  //   const fetchWidget = async (id) => {
  //     try {
  //       const response = await fetch(`${process.env.API_BASE}/webflow/workspace/${id}`, {
  //         method: 'GET',
  //         headers: {
  //           'Content-Type': 'application/json'
  //         },
  //         credentials: 'include'
  //       });

  //       // Check if the request actually resolves
  //       if (!response.ok) {
  //         const text = await response.text();
  //         throw new Error(`Server responded ${response.status}: ${text}`);
  //       }

  //       const data = await response.json();
  //       if (data) {
  //         const widgetScript = data.web_widget_script.replace(/\\n/g, '\n').replace(/\\"/g, '"');

  //         if (iframeRef.current && isOpen) {
  //           const doc =
  //             iframeRef.current.contentDocument || iframeRef.current.contentWindow.document;
  //           console.log('widget:', widgetScript);
  //           // Inject the script into iframe
  //           doc.open();
  //           doc.write(`
  //               <!DOCTYPE html>
  //               <html>
  //                 <head>
  //                   <meta charset="UTF-8" />
  //                   <title>Preview</title>
  //                   <style>
  //                     html, body {
  //                       margin: auto;
  //                       padding: 0;
  //                       width: 100%;
  //                       height: 100%;
  //                       display: flex;
  //                       justify-content: center;
  //                       align-items: center;
  //                     }
  //                     #ruut-container {
  //                       width: 100% !important;
  //                       height: 100% !important;
  //                       margin: auto !important;
  //                     }
  //                   </style>
  //                 </head>
  //                 <body>
  //                   <div id="ruut-container"></div>
  //                   ${widgetScript}

  //                 <script>

  //                   function tryClick() {
  //                     const launcher = document.querySelector('button[id^="launcher"], button[data-testid*="launcher"], .ruut-launcher, #chatwoot_live_chat_widget button');
  //                     console.log("LAUNCHER", launcher)

  //                     if (launcher) {
  //                       launcher.click();
  //                       console.log("Widget auto-clicked");
  //                     } else {
  //                     console.log("Widget failed to autoclick");
  //                       // setTimeout(tryClick, 5);
  //                     }
  //                   }
  //                   window.addEventListener("load", () => {
  //   console.log("[RUUT] 🪄 Window loaded — trying widget auto-click...");
  //   tryClick();
  // });
  //                 </script>
  //                 </body>
  //               </html>
  //             `);
  //           doc.close();
  //         }
  //       }
  //     } catch (error) {
  //       console.error('Failed to create workspace:', error);
  //     }
  //   };
  //   fetchWidget(id);
  // }, []);

  useEffect(() => {
    const fetchWidget = async (id) => {
      try {
        const response = await fetch(`${process.env.API_BASE}/webflow/workspace/${id}`, {
          method: 'GET',
          headers: { 'Content-Type': 'application/json' },
          credentials: 'include'
        });

        if (!response.ok) {
          const text = await response.text();
          throw new Error(`Server responded ${response.status}: ${text}`);
        }

        const data = await response.json();
        if (!data?.web_widget_script) return;

        let widgetScript = data.web_widget_script.replace(/\\n/g, '\n').replace(/\\"/g, '"').trim();
        const match = widgetScript.match(/<script[^>]*>([\s\S]*?)<\/script>/i);
        const extractedScript = match ? match[1].trim() : widgetScript;

        console.log('[RUUT] 🧩 Extracted widget script:', extractedScript.slice(0, 200));

        if (iframeRef.current && isOpen) {
          const iframe = iframeRef.current;
          iframe.src = 'about:blank';

          iframe.onload = () => {
            const doc = iframe.contentDocument;
            if (!doc) return;

            doc.open();
            doc.write(`
              <!DOCTYPE html>
              <html>
                <head>
                  <meta charset="UTF-8" />
                  <title>RUUT Widget Preview</title>
                  <style>
                    html, body {
                      margin: 0;
                      padding: 0;
                      width: 100%;
                      height: 100%;
                      background: #fff;
                      display: flex;
                      justify-content: center;
                      align-items: center;
                    }
                    #ruut-container {
                      width: 100%;
                      height: 100%;
                    }
                  </style>
                </head>
                <body>
                  <div id="ruut-container"></div>
                </body>
              </html>
            `);
            doc.close();

            const loader = doc.createElement('script');
            loader.type = 'text/javascript';
            loader.innerHTML = `
              (function() {
                try {
                  console.log("[RUUT] 🧠 Executing extracted widget script...");
                  ${extractedScript}
  
                  Object.defineProperty(window, 'ruutSDK', {
                    configurable: true,
                    set(value) {
                      console.log("[RUUT] 🔍 ruutSDK attached to window.");
                      this._ruutSDK = value;
  
                      const originalRun = value.run;
                      value.run = function(...args) {
                        console.log("[RUUT] ⚙️ ruutSDK.run() called — initializing widget...");
                        const result = originalRun.apply(this, args);
  
                        // 🧠 Broader search for any usable trigger
                        let attempt = 0;
                        const tryTrigger = () => {
                          attempt++;
                          const sdk = window._ruutSDK || window.ruutSDK;
                          const launcher = document.querySelector('button[id^="launcher"], .woot-widget-bubble, #chatwoot_live_chat_widget button');
  
                          if (sdk?.toggle) {
                            console.log("[RUUT] ✅ Found sdk.toggle() — running it...");
                            sdk.toggle();
                          } else if (sdk?.chatWidget?.toggle) {
                            console.log("[RUUT] ✅ Found sdk.chatWidget.toggle() — running it...");
                            sdk.chatWidget.toggle();
                          } else if (typeof window.toggleChat === 'function') {
                            console.log("[RUUT] ✅ Found window.toggleChat() — running it...");
                            window.toggleChat();
                          } else if (launcher) {
                            console.log("[RUUT] ✅ Found launcher button — clicking it...");
                            launcher.click();
                          } else if (attempt < 15) {
                            console.log(\`[RUUT] ⏳ No toggle or launcher yet (attempt \${attempt})\`);
                            setTimeout(tryTrigger, 1000);
                            return;
                          } else {
                            console.warn("[RUUT] ⚠️ No toggle or launcher found after waiting.");
                          }
                        };
  
                        setTimeout(tryTrigger, 2000);
                        return result;
                      };
                    },
                    get() {
                      return this._ruutSDK;
                    }
                  });
  
                } catch (err) {
                  console.error("[RUUT] ❌ Widget script error:", err);
                }
              })();
            `;
            doc.body.appendChild(loader);

            console.log('[RUUT] 🚀 Widget script injected & executing.');
          };
        }
      } catch (error) {
        console.error('❌ Failed to embed workspace:', error);
      }
    };

    fetchWidget(id);
  }, [isOpen]);

  if (!isOpen) return null;

  return createPortal(
    <Modal
      style={{ border: 'none' }}
      show={true}
      onHide={onClose}
      size="lg"
      centered
      backdrop="static"
      keyboard={false}
    >
      <Modal.Header closeButton>
        <Modal.Title style={{ width: '100%', textAlign: 'center', margin: 'auto' }}>
          WORKSPACE PREVIEW
        </Modal.Title>
      </Modal.Header>

      <Modal.Body>
        <iframe
          ref={iframeRef}
          width="80%"
          height="400"
          style={{
            display: 'block',
            alignItems: 'center',
            justifyContent: 'center',
            margin: 'auto'
          }}
          title="Preview Iframe"
        />
      </Modal.Body>

      <Modal.Footer>
        <Button
          className="d-flex align-items-center justify-content-center m-auto my-4"
          variant="primary"
          style={{ width: '50%', padding: '9.81px 12.07px' }}
          onClick={onClose}
        >
          Close Preview
        </Button>
      </Modal.Footer>
    </Modal>,
    document.getElementById('preview')
  );
}

export default Preview;
