// ==UserScript==
// @name         Cosmos Native Image Context Menu (Restore Right-Click & Save Image)
// @namespace    https://github.com/Jellouse/cosmos-native-context-menu
// @version      1.0.0
// @description  Restores Chrome's default right-click context menu on cosmos.so images so you can Copy image, Save image as, and Open image in new tab.
// @author       Johann Schnettker (Jellouse)
// @match        https://www.cosmos.so/*
// @match        https://cosmos.so/*
// @homepageURL  https://github.com/Jellouse/cosmos-native-context-menu
// @supportURL   https://github.com/Jellouse/cosmos-native-context-menu/issues
// @downloadURL  https://raw.githubusercontent.com/Jellouse/cosmos-native-context-menu/main/cosmos-native-context-menu.user.js
// @updateURL    https://raw.githubusercontent.com/Jellouse/cosmos-native-context-menu/main/cosmos-native-context-menu.user.js
// @run-at       document-start
// @grant        none
// @license      MIT
// ==/UserScript==

(() => {
  'use strict';

  let restored = [];
  let restoreTimer = null;

  function restoreOverlays() {
    if (restoreTimer) {
      clearTimeout(restoreTimer);
      restoreTimer = null;
    }
    for (const { el, value, priority } of restored) {
      if (value) {
        el.style.setProperty('pointer-events', value, priority);
      } else {
        el.style.removeProperty('pointer-events');
      }
    }
    restored = [];
  }

  function findUnderlyingMedia(x, y) {
    const stack = document.elementsFromPoint(x, y);
    if (!stack.length) return null;

    // Don't hijack right-click on actual UI buttons or inputs floating over an image
    if (stack[0].closest('button, input, textarea, select')) return null;

    const mediaIndex = stack.findIndex((el) => el.tagName === 'IMG' || el.tagName === 'VIDEO');
    if (mediaIndex === -1) return null;

    return { stack, mediaIndex, media: stack[mediaIndex] };
  }

  // On right-click (or macOS Ctrl+click), let Chrome's hit-test land directly on the <img>
  window.addEventListener(
    'mousedown',
    (e) => {
      const isRightClick = e.button === 2 || (e.button === 0 && e.ctrlKey);
      if (!isRightClick) return;

      restoreOverlays();
      const hit = findUnderlyingMedia(e.clientX, e.clientY);
      if (!hit) return;

      for (let i = 0; i < hit.mediaIndex; i++) {
        const el = hit.stack[i];
        restored.push({
          el,
          value: el.style.getPropertyValue('pointer-events'),
          priority: el.style.getPropertyPriority('pointer-events'),
        });
        el.style.setProperty('pointer-events', 'none', 'important');
      }

      if (getComputedStyle(hit.media).pointerEvents === 'none') {
        restored.push({
          el: hit.media,
          value: hit.media.style.getPropertyValue('pointer-events'),
          priority: hit.media.style.getPropertyPriority('pointer-events'),
        });
        hit.media.style.setProperty('pointer-events', 'auto', 'important');
      }

      restoreTimer = setTimeout(restoreOverlays, 250);
    },
    true
  );

  // Stop Cosmos's MediaContextMenuGuard and custom context menu before React/Radix sees it
  window.addEventListener(
    'contextmenu',
    (e) => {
      const isDirectMedia = e.target instanceof Element && (e.target.tagName === 'IMG' || e.target.tagName === 'VIDEO');
      const hit = isDirectMedia ? { media: e.target } : findUnderlyingMedia(e.clientX, e.clientY);
      if (!hit) return;

      e.stopImmediatePropagation();
      e.stopPropagation();
      setTimeout(restoreOverlays, 0);
    },
    true
  );

  window.addEventListener('mouseup', restoreOverlays, true);
  window.addEventListener('blur', restoreOverlays, true);
})();
