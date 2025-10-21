// import React, { useEffect, useRef } from 'react';
// import { createPortal } from 'react-dom';
// import { Modal, Button } from 'react-bootstrap';
// import { useParams } from 'react-router-dom';

// function Preview({ isOpen, onClose }) {
//   const iframeRef = useRef(null);
//   const { id } = useParams();

//   // useEffect(() => {
//   //   const fetchWidget = async (id) => {
//   //     try {
//   //       const response = await fetch(`${process.env.API_BASE}/webflow/workspace/${id}`, {
//   //         method: 'GET',
//   //         headers: {
//   //           'Content-Type': 'application/json'
//   //         },
//   //         credentials: 'include'
//   //       });

//   //       // Check if the request actually resolves
//   //       if (!response.ok) {
//   //         const text = await response.text();
//   //         throw new Error(`Server responded ${response.status}: ${text}`);
//   //       }

//   //       const data = await response.json();
//   //       if (data) {
//   //         const widgetScript = data.web_widget_script.replace(/\\n/g, '\n').replace(/\\"/g, '"');

//   //         if (iframeRef.current && isOpen) {
//   //           const doc =
//   //             iframeRef.current.contentDocument || iframeRef.current.contentWindow.document;
//   //           console.log('widget:', widgetScript);
//   //           // Inject the script into iframe
//   //           doc.open();
//   //           doc.write(`
//   //               <!DOCTYPE html>
//   //               <html>
//   //                 <head>
//   //                   <meta charset="UTF-8" />
//   //                   <title>Preview</title>
//   //                   <style>
//   //                     html, body {
//   //                       margin: auto;
//   //                       padding: 0;
//   //                       width: 100%;
//   //                       height: 100%;
//   //                       display: flex;
//   //                       justify-content: center;
//   //                       align-items: center;
//   //                     }
//   //                     #ruut-container {
//   //                       width: 100% !important;
//   //                       height: 100% !important;
//   //                       margin: auto !important;
//   //                     }
//   //                   </style>
//   //                 </head>
//   //                 <body>
//   //                   <div id="ruut-container"></div>
//   //                   ${widgetScript}

//   //                 <script>

//   //                   function tryClick() {
//   //                     const launcher = document.querySelector('button[id^="launcher"], button[data-testid*="launcher"], .ruut-launcher, #chatwoot_live_chat_widget button');
//   //                     console.log("LAUNCHER", launcher)

//   //                     if (launcher) {
//   //                       launcher.click();
//   //                       console.log("Widget auto-clicked");
//   //                     } else {
//   //                     console.log("Widget failed to autoclick");
//   //                       // setTimeout(tryClick, 5);
//   //                     }
//   //                   }
//   //                   window.addEventListener("load", () => {
//   //   console.log("[RUUT] 🪄 Window loaded — trying widget auto-click...");
//   //   tryClick();
//   // });
//   //                 </script>
//   //                 </body>
//   //               </html>
//   //             `);
//   //           doc.close();
//   //         }
//   //       }
//   //     } catch (error) {
//   //       console.error('Failed to create workspace:', error);
//   //     }
//   //   };
//   //   fetchWidget(id);
//   // }, []);

//   useEffect(() => {
//     const fetchWidget = async (id) => {
//       try {
//         const response = await fetch(`${process.env.API_BASE}/webflow/workspace/${id}`, {
//           method: 'GET',
//           headers: { 'Content-Type': 'application/json' },
//           credentials: 'include'
//         });

//         if (!response.ok) {
//           const text = await response.text();
//           throw new Error(`Server responded ${response.status}: ${text}`);
//         }

//         const data = await response.json();
//         if (!data?.web_widget_script) return;

//         let widgetScript = data.web_widget_script.replace(/\\n/g, '\n').replace(/\\"/g, '"').trim();
//         const match = widgetScript.match(/<script[^>]*>([\s\S]*?)<\/script>/i);
//         const extractedScript = match ? match[1].trim() : widgetScript;

//         console.log('[RUUT] 🧩 Extracted widget script:', extractedScript.slice(0, 200));

//         if (iframeRef.current && isOpen) {
//           const iframe = iframeRef.current;
//           iframe.src = 'about:blank';

//           iframe.onload = () => {
//             const doc = iframe.contentDocument;
//             if (!doc) return;

//             doc.open();
//             doc.write(`
//             <!DOCTYPE html>
//             <html>
//               <head>
//                 <meta charset="UTF-8" />
//                 <title>RUUT Widget Preview</title>
//                 <style>
//                   html, body {
//                     margin: 0;
//                     padding: 0;
//                     width: 100%;
//                     height: 100%;
//                     display: flex;
//                     justify-content: center;
//                     align-items: center;
//                     background: #f9f9f9;
//                   }
//                   #ruut-container {
//                     width: 95%;
//                     height: 95%;
//                     max-width: 480px;
//                     max-height: 700px;
//                     border-radius: 16px;
//                     box-shadow: 0 6px 24px rgba(0,0,0,0.15);

//                     overflow: auto;
//                     display: flex;
//                     justify-content: center;
//                     align-items: center;
//                     transition: all 0.3s ease;
//                   }
//                   #loader {
//                     font-family: sans-serif;
//                     color: #777;
//                     font-size: 14px;
//                     animation: pulse 1.5s infinite;
//                   }
//                   @keyframes pulse {
//                     0% { opacity: 0.6; }
//                     50% { opacity: 1; }
//                     100% { opacity: 0.6; }
//                   }
//                 </style>
//               </head>
//               <body>
//                 <div id="ruut-container">
//                   <div id="loader">🌀 Loading widget...</div>
//                 </div>
//               </body>
//             </html>
//           `);
//             doc.close();

//             const loader = doc.createElement('script');
//             loader.type = 'text/javascript';
//             loader.innerHTML = `
//             (function() {
//               try {
//                 console.log("[RUUT] 🧠 Executing extracted widget script...");

//                 const container = document.getElementById("ruut-container");
//                 const loaderEl = document.getElementById("loader");

//                 const BASE_URL = "https://app.ruut.chat";
//                 const TOKEN = "${data.website_token || 'pvoRCdKr8Foyv4iTGjKAUzgu'}";

//                 // 🧩 MutationObserver to monitor new DOM nodes
//                 const observer = new MutationObserver((mutations) => {
//                   for (const mutation of mutations) {
//                     mutation.addedNodes.forEach((node) => {
//                       if (node.id || node.className) {
//                         console.log("[RUUT] ➕ New node:", node.id || node.className, node);
//                       }

//                       // 🧱 Detect and fix Chatwoot iframe
//                       if (node.id === "cw-widget-holder" || node.classList?.contains("woot-widget-holder")) {
//                         console.log("[RUUT] 🪄 Adjusting widget holder styling...");
//                         Object.assign(node.style, {
//                           position: "relative",
//                           width: "100%",
//                           height: "100%",
//                           maxWidth: "100%",
//                           maxHeight: "100%",
//                           boxShadow: "none",
//                           borderRadius: "inherit",
//                           overflow: "hidden",
//                           display: "flex",
//                           justifyContent: "center",
//                           alignItems: "center",
//                           background: "white"
//                         });

//                         // wait for inner iframe
//                         const fixIframe = () => {
//                           const iframe = node.querySelector("iframe#chatwoot_live_chat_widget");
//                           if (iframe) {
//                             console.log("[RUUT] 👁️ Making widget iframe visible...");
//                             Object.assign(iframe.style, {
//                               visibility: "visible",
//                               opacity: "1",
//                               width: "100%",
//                               height: "100%",
//                               border: "none",
//                               borderRadius: "inherit"
//                             });
//                           } else {
//                             setTimeout(fixIframe, 500);
//                           }
//                         };
//                         fixIframe();
//                       }
//                     });
//                   }
//                 });
//                 observer.observe(document.body, { childList: true, subtree: true });
//                 console.log("[RUUT] 🔭 MutationObserver started — watching for widget DOM changes...");

//                 // Load SDK
//                 const sdk = document.createElement("script");
//                 sdk.src = BASE_URL + "/packs/js/sdk.js";
//                 sdk.async = true;
//                 document.head.appendChild(sdk);

//                 sdk.onload = function() {
//                   console.log("[RUUT] 📦 SDK script loaded!");

//                   if (window.ruutSDK && typeof window.ruutSDK.run === "function") {
//                     console.log("[RUUT] ⚙️ Running ruutSDK...");

//                     // Redirect SDK append calls
//                     const originalAppend = document.body.appendChild;
//                     document.body.appendChild = function(el) {
//                       if (el.id === "cw-widget-holder" || el.classList?.contains("woot-widget-holder")) {
//                         console.log("[RUUT] 🎯 Redirecting widget mount to #ruut-container");
//                         container.appendChild(el);
//                         return el;
//                       }
//                       return originalAppend.call(document.body, el);
//                     };

//                     // Initialize SDK
//                     window.ruutSDK.run({
//                       websiteToken: TOKEN,
//                       baseUrl: BASE_URL,
//                       target: "#ruut-container"
//                     });

//                     // Wait for $ruut
//                     const checkRuut = (attempt = 1) => {
//                       const ruut = window.$ruut;
//                       if (ruut && typeof ruut.toggle === "function") {
//                         console.log("[RUUT] ✅ $ruut ready — toggling open inside container!");
//                         loaderEl.textContent = "✅ Widget Ready!";
//                         setTimeout(() => loaderEl.remove(), 300);
//                         ruut.toggle();

//                         // also manually reveal iframe in case toggle doesn't
//                         const iframe = container.querySelector("iframe#chatwoot_live_chat_widget");
//                         if (iframe) {
//                           iframe.style.visibility = "visible";
//                           iframe.style.opacity = "1";
//                         }
//                       } else {
//                         console.log(\`[RUUT] ⏳ Waiting for $ruut (attempt \${attempt})...\`);
//                         if (attempt < 25) setTimeout(() => checkRuut(attempt + 1), 1000);
//                         else loaderEl.textContent = "⚠️ Failed to load widget.";
//                       }
//                     };
//                     setTimeout(checkRuut, 1500);
//                   } else {
//                     console.error("[RUUT] ❌ SDK loaded but window.ruutSDK.run not found");
//                     loaderEl.textContent = "❌ SDK load error.";
//                   }
//                 };

//               } catch (err) {
//                 console.error("[RUUT] ❌ Widget script error:", err);
//               }
//             })();
//             `;

//             doc.body.appendChild(loader);

//             console.log('[RUUT] 🚀 Widget script injected & executing.');
//           };
//         }
//       } catch (error) {
//         console.error('❌ Failed to embed workspace:', error);
//       }
//     };

//     fetchWidget(id);
//   }, [isOpen]);

//   if (!isOpen) return null;

//   return createPortal(
//     <Modal
//       style={{ border: 'none' }}
//       show={true}
//       onHide={onClose}
//       size="lg"
//       centered
//       backdrop="static"
//       keyboard={false}
//     >
//       <Modal.Header closeButton>
//         <Modal.Title style={{ width: '100%', textAlign: 'center', margin: 'auto' }}>
//           WORKSPACE PREVIEW
//         </Modal.Title>
//       </Modal.Header>

//       <Modal.Body>
//         <iframe
//           ref={iframeRef}
//           width="80%"
//           height="400"
//           style={{
//             display: 'block',
//             alignItems: 'center',
//             justifyContent: 'center',
//             margin: 'auto'
//           }}
//           title="Preview Iframe"
//         />
//       </Modal.Body>

//       <Modal.Footer>
//         <Button
//           className="d-flex align-items-center justify-content-center m-auto my-4"
//           variant="primary"
//           style={{ width: '50%', padding: '9.81px 12.07px' }}
//           onClick={onClose}
//         >
//           Close Preview
//         </Button>
//       </Modal.Footer>
//     </Modal>,
//     document.getElementById('preview')
//   );
// }

// export default Preview;

import React, { useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import { Modal, Button } from 'react-bootstrap';
import { useParams } from 'react-router-dom';

function Preview({ isOpen, onClose }) {
  const iframeRef = useRef(null);
  const { id } = useParams();

  useEffect(() => {
    if (!isOpen || !iframeRef.current) return;

    const iframe = iframeRef.current;
    iframe.src = 'about:blank';

    iframe.onload = () => {
      const doc = iframe.contentDocument || iframe.contentWindow.document;

      // Write base structure with a container
      doc.open();
      doc.write(`
        <!DOCTYPE html>
        <html lang="en">
          <head>
            <meta charset="UTF-8" />
            <base href="https://app.ruut.chat"/>
            <title>RUUT Widget Preview</title>
            <style>
              html, body {
                margin: 0;
                padding: 0;
                width: 100%;
                height: 100%;
                background: #f9f9f9;
                display: flex;
                justify-content: center;
                align-items: center;
              }
              #ruut-container {
                width: 95%;
                height: 95%;
                max-width: 480px;
                max-height: 700px;
                border-radius: 16px;
                box-shadow: 0 6px 24px rgba(0,0,0,0.15);
                overflow: hidden;
                display: flex;
                justify-content: center;
                align-items: center;
                position: relative;
              }
              #loader {
                font-family: sans-serif;
                color: #777;
                font-size: 14px;
                animation: pulse 1.5s infinite;
              }
              @keyframes pulse {
                0% { opacity: 0.6; }
                50% { opacity: 1; }
                100% { opacity: 0.6; }
              }
            </style>
          </head>
          <body>
            <div id="ruut-container">
              <div id="loader">🌀 Loading Ruut Chat Widget...</div>
            </div>

            <script>
              window.ruutSettings = {
                position: "right",
                type: "standard",
                launcherTitle: "Chat with us"
              };
              (function(d, t) {
                var BASE_URL = "https://app.ruut.chat";
                var g = d.createElement(t),
                    s = d.getElementsByTagName(t)[0];
                g.src = BASE_URL + "/packs/js/sdk.js";
                g.defer = true;
                g.async = true;
                s.parentNode.insertBefore(g, s);
                g.onload = function() {
                  console.log("[RUUT] ✅ SDK loaded");
                  window.ruutSDK.run({
                    websiteToken: "Ru9k9gfFJemtgfgQFRabgJMF",
                    baseUrl: BASE_URL
                  });
                  const loader = document.getElementById("loader");
                  if (loader) loader.textContent = "✅ Widget Ready!";
                };
                g.onerror = function(e) {
                  console.error("[RUUT] ❌ SDK failed to load", e);
                  const loader = document.getElementById("loader");
                  if (loader) loader.textContent = "⚠️ Failed to load SDK.";
                };
              })(document, "script");
            </script>
          </body>
        </html>
      `);
      doc.close();
    };
  }, [isOpen, id]);

  if (!isOpen) return null;

  return createPortal(
    <Modal show={true} onHide={onClose} size="lg" centered backdrop="static" keyboard={false}>
      <Modal.Header closeButton>
        <Modal.Title style={{ width: '100%', textAlign: 'center', margin: 'auto' }}>
          WORKSPACE PREVIEW
        </Modal.Title>
      </Modal.Header>

      <Modal.Body>
        <iframe
          ref={iframeRef}
          width="100%"
          height="500"
          style={{
            display: 'block',
            border: 'none',
            borderRadius: '12px',
            boxShadow: '0 6px 18px rgba(0,0,0,0.1)',
            margin: 'auto'
          }}
          title="RUUT Chat Preview"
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
