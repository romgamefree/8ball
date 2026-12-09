/* Local platform services used by the game.
 * This replaces the former external publisher SDK with browser-native APIs.
 */
(function (window) {
   "use strict";

   var storage = window.localStorage;
   var noop = function () { return Promise.resolve(); };

   window.fenster = window;
   window.fenster.subscribeToOffsetUpdates = function () {};

   window.famobi_analytics = {
      EVENT_LEVELFAIL: "EVENT_LEVELFAIL",
      EVENT_LEVELSCORE: "EVENT_LEVELSCORE",
      EVENT_LEVELSUCCESS: "EVENT_LEVELSUCCESS",
      EVENT_VOLUMECHANGE: "EVENT_VOLUMECHANGE",
      trackScreen: noop,
      trackEvent: noop
   };

   window.famobi = {
      localStorage: {
         getItem: function (key) {
            try { return storage.getItem(key); } catch (error) { return null; }
         },
         setItem: function (key, value) {
            try { storage.setItem(key, String(value)); } catch (error) {}
         },
         removeItem: function (key) {
            try { storage.removeItem(key); } catch (error) {}
         }
      },
      getOrientation: function () {
         return window.innerWidth < window.innerHeight ? "portrait" : "landscape";
      },
      onOrientationChange: function (callback) {
         window.addEventListener("resize", callback, false);
      },
      getBrandingButtonImage: function () {
         return "assets/img/More_Games600x253_transparent.png";
      },
      hasFeature: function (feature) {
         return feature === "multiplayer_local";
      },
      moreGamesLink: noop,
      log: function () {
         if (window.console && console.debug) console.debug.apply(console, arguments);
      }
   };
})(window);
