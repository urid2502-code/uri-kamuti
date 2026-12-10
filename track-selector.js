(function () {
  'use strict';
  var carousel = document.querySelector('.track-carousel');
  if (!carousel) return;
  var slides = Array.prototype.slice.call(carousel.querySelectorAll('.track-slide'));
  var tabs = Array.prototype.slice.call(carousel.querySelectorAll('[data-track]'));
  var previous = carousel.querySelector('.track-previous');
  var next = carousel.querySelector('.track-next');
  var counter = carousel.querySelector('.track-count');
  var current = 0;
  function show(index) {
    current = Math.max(0, Math.min(slides.length - 1, index));
    slides.forEach(function (slide, i) { slide.hidden = i !== current; });
    tabs.forEach(function (tab, i) { tab.setAttribute('aria-current', i === current ? 'true' : 'false'); });
    // The page accent (e.g. "היום?" in the heading) follows the selected track: green for quant, blue for English.
    document.body.setAttribute('data-track', slides[current].classList.contains('track-english') ? 'english' : 'quant');
    previous.disabled = current === 0;
    next.disabled = current === slides.length - 1;
    counter.innerHTML = '0' + (current + 1) + ' <span>/</span> 0' + slides.length;
  }
  tabs.forEach(function (tab, i) { tab.addEventListener('click', function () { show(i); }); });
  previous.addEventListener('click', function () { show(current - 1); });
  next.addEventListener('click', function () { show(current + 1); });
  carousel.addEventListener('keydown', function (event) {
    if (event.key === 'ArrowLeft') { event.preventDefault(); show(current + 1); }
    if (event.key === 'ArrowRight') { event.preventDefault(); show(current - 1); }
  });
  var start = null;
  carousel.querySelector('.track-slides').addEventListener('pointerdown', function (event) {
    if (event.pointerType === 'touch') start = {x:event.clientX, y:event.clientY};
  });
  carousel.querySelector('.track-slides').addEventListener('pointerup', function (event) {
    if (!start) return;
    var dx = event.clientX - start.x;
    var dy = event.clientY - start.y;
    if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy)) show(current + (dx > 0 ? 1 : -1));
    start = null;
  });
  carousel.querySelector('.track-slides').addEventListener('pointercancel', function () { start = null; });
  document.getElementById('selector-year').textContent = new Date().getFullYear();
  show(0);
  document.body.classList.add('is-ready');
  if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost')) {
    window.addEventListener('load', function () {
      navigator.serviceWorker.register('sw.js').catch(function (error) {
        console.warn('Service worker registration failed:', error);
      });
    });
  }
}());
