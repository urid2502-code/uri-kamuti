(function () {
  'use strict';
  var containers = document.querySelectorAll('.account-avatar');
  if (!containers.length) return;
  var fallback = '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="8" r="4" fill="white"/><path d="M4 21a8 8 0 0 1 16 0" fill="white"/></svg>';
  var store;
  try {
    var uid = localStorage.getItem('uriq:uid');
    store = JSON.parse(localStorage.getItem('uri-kamuti:v2' + (uid ? ':' + uid : '')) || '{}');
  } catch (error) {
    console.warn('Unable to read the saved profile avatar:', error);
    store = {};
  }
  var avatars = window.URIQ_AVATARS || {};
  var avatar = store && avatars[store.avatar];
  var markup = avatar && window.URIQ_LOOK ? window.URIQ_LOOK.render(store.avatar, store.look) : avatar ? avatar.svg : fallback;
  containers.forEach(function (container) { container.innerHTML = markup; });
}());
