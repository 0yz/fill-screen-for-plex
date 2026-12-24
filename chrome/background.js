// Handle extension icon clicks
chrome.action.onClicked.addListener(async (tab) => {
  try {
    const results = await chrome.scripting.executeScript({
      target: { tabId: tab.id },
      func: () => {
        // Check if the Plex player is on this page
        if (!document.querySelector("div[class^='Player-fullPlayerContainer-'] video")) {
          // Collect basic info for bug reports
          const classes = [];
          for (let el = document.querySelector('video'); el; el = el.parentElement) {
            if (el.className) classes.push(el.className);
          }
          const log = [
            'Fill Screen for Plex ' + chrome.runtime.getManifest().version,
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
      }
    });
    
    const enabled = results[0].result;
    const css = { target: { tabId: tab.id }, files: ["style.css"] };
    
    if (enabled === true) {
      await chrome.scripting.insertCSS(css);
    } else if (enabled === false) {
      await chrome.scripting.removeCSS(css);
    }
  } catch (error) {
    console.error("Extension error:", error);
  }
});
