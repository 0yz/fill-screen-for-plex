// Handle extension icon clicks
browser.browserAction.onClicked.addListener(async (tab) => {
  try {
    const results = await browser.tabs.executeScript(tab.id, {
      code: `
        (function() {
          // Check if the Plex player is on this page
          if (!document.querySelector("div[class^='Player-fullPlayerContainer-'] video")) {
            // Collect basic info for bug reports
            const classes = [];
            for (let el = document.querySelector('video'); el; el = el.parentElement) {
              if (el.className) classes.push(el.className);
            }
            const log = [
              'Fill Screen for Plex ' + browser.runtime.getManifest().version,
              'path: ' + window.location.pathname,
              'videos: ' + document.querySelectorAll('video').length,
              'classes: ' + (classes.join(' < ') || 'none'),
              navigator.userAgent
            ].join(' | ');
            prompt('No Plex player found. Play a video first, then click the extension again. If it still does not work, copy this log into a bug report:', log);
            return null;
          }

          // Toggle state is kept on the page, so it resets on reload
          window.fillScreen = !window.fillScreen;
          return window.fillScreen;
        })();
      `
    });
    
    const enabled = results[0];
    
    if (enabled === true) {
      await browser.tabs.insertCSS(tab.id, { file: "style.css" });
    } else if (enabled === false) {
      await browser.tabs.removeCSS(tab.id, { file: "style.css" });
    }
  } catch (error) {
    console.error("Extension error:", error);
  }
});
