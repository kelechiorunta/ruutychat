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
            
                // Ensure container exists
                var container = document.getElementById("ruut-container");
                if (!container) {
                  container = document.createElement("div");
                  container.id = "ruut-container";
                  document.body.appendChild(container);
                  console.log("[RUUT] 🧩 Created #ruut-container dynamically");
                }
            
                // 🧱 Make it smaller & centered inside iframe
                Object.assign(container.style, {
                  position: "relative",
                  display: "flex",
                  justifyContent: "center",
                  alignItems: "center",
                  width: "90%",
                  height: "90%",
                  margin: "auto",
                  background: "transparent",
                  borderRadius: "16px",
                  boxShadow: "0 4px 12px rgba(0,0,0,0.2)",
                
                });
            
                // center it in body (iframe)
                document.body.style.display = "flex";
                document.body.style.justifyContent = "center";
                document.body.style.alignItems = "center";
                document.body.style.height = "100vh";
                document.body.style.margin = "0";
                document.body.style.background = "transparent";
            
                var BASE_URL = "https://app.ruut.chat";
                const TOKEN = "${data.website_token || 'pvoRCdKr8Foyv4iTGjKAUzgu'}";
            
                // Load the SDK script
                var g = document.createElement("script");
                g.src = BASE_URL + "/packs/js/sdk.js";
                g.defer = true;
                g.async = true;
                document.head.appendChild(script);
            
                g.onload = function() {
                  console.log("[RUUT] 📦 SDK script loaded!");
                  if (window.ruutSDK && typeof window.ruutSDK.run === "function") {
                    console.log("[RUUT] ⚙️ Running ruutSDK...");
                    window.ruutSDK.run({
                      websiteToken: TOKEN,
                      baseUrl: BASE_URL,
                      target: "#ruut-container",
                    });
            
                    // Wait for $ruut then open
                    const checkRuut = (attempt = 1) => {
                      const ruut = window.$ruut;
                      if (ruut && typeof ruut.toggle === "function") {
                        console.log("[RUUT] ✅ $ruut ready — toggling open inside container!");
                        ruut.toggle();
                      } else {
                        console.log(\`[RUUT] ⏳ Waiting for $ruut (attempt \${attempt})...\`);
                        if (attempt < 20) setTimeout(() => checkRuut(attempt + 1), 1000);
                      }
                    };
                    setTimeout(checkRuut, 1500);
                  } else {
                    console.error("[RUUT] ❌ SDK loaded but window.ruutSDK.run not found");
                  }
                };
            
                document.body.appendChild(g);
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
