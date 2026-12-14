// =========================================================
// script.js - makes the profile page work like a book
//  1. Fit the book to any screen (no scrolling)
//  2. Turn pages (with a page-flip, butterflies and fairies)
//  3. Keyboard and swipe controls
//  (the photo gallery and the guestbook are Vue components: see components.js)
// =========================================================

document.addEventListener('DOMContentLoaded', function () {

  var stage = document.getElementById('stage');
  var book = document.getElementById('book');
  var magic = document.getElementById('magic');

  // The pages, in reading order (these are the ids in index.html)
  var order = ['home', 'about', 'hobbies', 'projects', 'project-meteor',
               'project-rethrift', 'project-natserv', 'socials', 'guestbook', 'reminder'];

  var current = 0;          // which page we are on
  var busy = false;         // true while a page is turning
  var stageW = 1280;
  var stageH = 720;

  // Some people turn animations off in their device settings. We respect that.
  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;


  // ---------------------------------------------------------
  // 1. Fit the book to the screen
  // ---------------------------------------------------------
  // true while the visitor is typing (the phone keyboard makes the screen shorter,
  // and we don't want the whole book to shrink because of that)
  function isTyping() {
    var el = document.activeElement;
    return !!el && (el.tagName === 'INPUT' || el.tagName === 'TEXTAREA');
  }

  function fitStage() {
    if (isTyping()) { return; }
    var portrait = window.innerWidth / window.innerHeight < 0.9;   // phone held upright
    var ratio = window.innerHeight / window.innerWidth;

    // The book is always 1280 wide (720 on a phone). Its height follows the screen,
    // so it fills the whole screen with no empty bars.
    stageW = portrait ? 720 : 1280;
    stageH = Math.round(stageW * ratio);
    stageH = portrait ? Math.min(Math.max(stageH, 1180), 1700)
                      : Math.min(Math.max(stageH, 680), 900);

    stage.style.width = stageW + 'px';
    stage.style.height = stageH + 'px';

    var scale = Math.min(window.innerWidth / stageW, window.innerHeight / stageH);
    stage.style.setProperty('--scale', scale);
    document.body.classList.toggle('portrait', portrait);
  }

  window.addEventListener('resize', fitStage);
  // when the keyboard closes, fit the book again
  document.addEventListener('focusout', function () { setTimeout(fitStage, 400); });
  fitStage();


  // ---------------------------------------------------------
  // 2. Turning pages
  // ---------------------------------------------------------
  function pageAt(index) {
    return document.getElementById(order[index]);
  }

  // Show one page and hide the rest
  function showPage(index) {
    for (var i = 0; i < order.length; i++) {
      pageAt(i).classList.toggle('is-active', i === index);
    }
    current = index;
    pageAt(index).focus({ preventScroll: true });

    try {
      history.replaceState(null, '', '#' + order[index]);
    } catch (e) { /* not important */ }
  }

  // Make a copy of a page that can flip like paper
  function makeLeaf(sourcePage) {
    var copy = sourcePage.cloneNode(true);
    copy.removeAttribute('id');
    copy.removeAttribute('tabindex');
    copy.querySelectorAll('[id]').forEach(function (el) { el.removeAttribute('id'); });
    copy.classList.add('is-active');

    var leaf = document.createElement('div');
    leaf.className = 'leaf';
    leaf.setAttribute('aria-hidden', 'true');
    leaf.setAttribute('inert', '');            // the copy can't be clicked or tabbed into

    var front = document.createElement('div');
    front.className = 'leaf-front';
    front.appendChild(copy);

    var back = document.createElement('div');
    back.className = 'leaf-back';

    leaf.appendChild(front);
    leaf.appendChild(back);
    return leaf;
  }

  function goTo(target) {
    if (busy || target === current || target < 0 || target >= order.length) {
      return;
    }

    // No animation for people who asked for less motion
    if (reduceMotion) {
      showPage(target);
      return;
    }

    busy = true;
    var forward = target > current;
    var leaf;

    if (forward) {
      // The old page lifts up and turns over. The new page waits underneath.
      leaf = makeLeaf(pageAt(current));
      book.appendChild(leaf);
      showPage(target);
      leaf.getBoundingClientRect();            // let the browser draw it first
      leaf.classList.add('is-open');
    } else {
      // The new page starts turned over on the left, then turns back down.
      leaf = makeLeaf(pageAt(target));
      leaf.classList.add('is-open', 'no-anim');
      book.appendChild(leaf);
      leaf.getBoundingClientRect();
      leaf.classList.remove('no-anim');
      leaf.classList.remove('is-open');
    }

    spawnMagic();

    var finished = false;
    function finish() {
      if (finished) { return; }
      finished = true;
      if (!forward) { showPage(target); }
      leaf.remove();
      busy = false;
    }

    leaf.addEventListener('transitionend', function (e) {
      if (e.target === leaf && e.propertyName === 'transform') { finish(); }
    });
    setTimeout(finish, 1400);                  // safety, in case transitionend never comes
  }

  // Buttons: data-go="about", data-next, data-prev
  document.addEventListener('click', function (event) {
    var button = event.target.closest('button');
    if (!button) { return; }

    if (button.hasAttribute('data-go')) {
      goTo(order.indexOf(button.getAttribute('data-go')));
    } else if (button.hasAttribute('data-next')) {
      goTo(current + 1);
    } else if (button.hasAttribute('data-prev')) {
      goTo(current - 1);
    }
  });

  // Open on the page named in the link (for example ...index.html#socials)
  var startPage = order.indexOf(window.location.hash.slice(1));
  showPage(startPage > 0 ? startPage : 0);


  // ---------------------------------------------------------
  // 2b. Butterflies, fairies and sparkles
  // ---------------------------------------------------------
  function rand(min, max) {
    return min + Math.random() * (max - min);
  }

  function pick(list) {
    return list[Math.floor(Math.random() * list.length)];
  }

  var butterflyColors = [
    ['#f7a1b5', '#e0556f'],
    ['#ffb08a', '#e8684f'],
    ['#ffd08a', '#f08a5d'],
    ['#f3b6e0', '#c46fb0'],
    ['#ffc2c7', '#ea7c88']
  ];

  function butterflySVG() {
    var c = pick(butterflyColors);
    return '<svg viewBox="0 0 100 80" aria-hidden="true">' +
      '<g class="wl">' +
        '<path d="M50 32 C38 4 6 0 4 22 C3 38 28 44 50 36Z" fill="' + c[0] + '" stroke="#8e1c2b" stroke-width="1.5"/>' +
        '<path d="M50 38 C36 40 14 46 20 60 C26 72 46 62 50 42Z" fill="' + c[1] + '" stroke="#8e1c2b" stroke-width="1.5"/>' +
        '<circle cx="24" cy="22" r="4" fill="#fff" opacity=".8"/>' +
      '</g>' +
      '<g class="wr">' +
        '<path d="M50 32 C62 4 94 0 96 22 C97 38 72 44 50 36Z" fill="' + c[0] + '" stroke="#8e1c2b" stroke-width="1.5"/>' +
        '<path d="M50 38 C64 40 86 46 80 60 C74 72 54 62 50 42Z" fill="' + c[1] + '" stroke="#8e1c2b" stroke-width="1.5"/>' +
        '<circle cx="76" cy="22" r="4" fill="#fff" opacity=".8"/>' +
      '</g>' +
      '<ellipse cx="50" cy="38" rx="2.8" ry="16" fill="#6b1420"/>' +
      '<path d="M49 24 Q44 12 38 10 M51 24 Q56 12 62 10" stroke="#6b1420" stroke-width="1.6" fill="none" stroke-linecap="round"/>' +
    '</svg>';
  }

  var dressColors = ['#f08aa0', '#f6a07c', '#d98ae0', '#ff9fb2'];

  function fairySVG() {
    var dress = pick(dressColors);
    return '<svg class="fairy" viewBox="0 0 80 100" aria-hidden="true">' +
      '<circle cx="40" cy="52" r="34" fill="#fff6d8" opacity=".35"/>' +
      '<g class="wl">' +
        '<ellipse cx="22" cy="40" rx="20" ry="11" transform="rotate(-28 22 40)" fill="#ffffff" fill-opacity=".75" stroke="#f3b6c4" stroke-width="1"/>' +
        '<ellipse cx="26" cy="58" rx="14" ry="8" transform="rotate(18 26 58)" fill="#ffe0ea" fill-opacity=".75" stroke="#f3b6c4" stroke-width="1"/>' +
      '</g>' +
      '<g class="wr">' +
        '<ellipse cx="58" cy="40" rx="20" ry="11" transform="rotate(28 58 40)" fill="#ffffff" fill-opacity=".75" stroke="#f3b6c4" stroke-width="1"/>' +
        '<ellipse cx="54" cy="58" rx="14" ry="8" transform="rotate(-18 54 58)" fill="#ffe0ea" fill-opacity=".75" stroke="#f3b6c4" stroke-width="1"/>' +
      '</g>' +
      '<circle cx="40" cy="22" r="10" fill="#5a2a2a"/>' +
      '<circle cx="40" cy="26" r="8.5" fill="#ffd9c7"/>' +
      '<circle cx="40" cy="15" r="4.5" fill="#5a2a2a"/>' +
      '<path d="M40 36 C32 38 28 48 24 68 Q40 76 56 68 C52 48 48 38 40 36Z" fill="' + dress + '"/>' +
      '<path d="M36 70 L35 86 M44 70 L45 86" stroke="#ffd9c7" stroke-width="3" stroke-linecap="round"/>' +
      '<path d="M33 42 L22 52 M47 42 L62 36" stroke="#ffd9c7" stroke-width="3" stroke-linecap="round"/>' +
      '<path d="M62 36 L70 28" stroke="#c98a3a" stroke-width="2" stroke-linecap="round"/>' +
      '<path d="M72 18 L74 25 L81 27 L74 29 L72 36 L70 29 L63 27 L70 25Z" fill="#ffe27a" stroke="#f0b13a" stroke-width=".8"/>' +
    '</svg>';
  }

  var sparkSVG = '<svg viewBox="0 0 20 20" aria-hidden="true">' +
    '<path d="M10 0 L12.4 7.6 L20 10 L12.4 12.4 L10 20 L7.6 12.4 L0 10 L7.6 7.6Z" fill="#fff3b0" stroke="#f3b64a" stroke-width=".7"/>' +
    '</svg>';

  // Put one flying thing on the screen
  function addFlyer(svgMarkup, size, x, y, dx, dy, rot, dur, delay) {
    var el = document.createElement('div');
    el.className = 'fly';
    el.style.setProperty('--x', x + 'px');
    el.style.setProperty('--y', y + 'px');
    el.style.setProperty('--dx', dx + 'px');
    el.style.setProperty('--dy', dy + 'px');
    el.style.setProperty('--rot', rot + 'deg');
    el.style.setProperty('--size', size + 'px');
    el.style.setProperty('--dur', dur + 's');
    el.style.setProperty('--delay', delay + 's');
    el.innerHTML = '<div class="bob">' + svgMarkup + '</div>';
    magic.appendChild(el);

    el.addEventListener('animationend', function (e) {
      if (e.target === el) { el.remove(); }
    });
  }

  function addSpark(x, y, size, dur, delay) {
    var el = document.createElement('div');
    el.className = 'spark';
    el.style.setProperty('--x', x + 'px');
    el.style.setProperty('--y', y + 'px');
    el.style.setProperty('--size', size + 'px');
    el.style.setProperty('--dur', dur + 's');
    el.style.setProperty('--delay', delay + 's');
    el.innerHTML = sparkSVG;
    magic.appendChild(el);

    el.addEventListener('animationend', function () { el.remove(); });
  }

  // A burst of butterflies, fairies and sparkles when a page turns
  function spawnMagic() {
    if (reduceMotion) { return; }
    var i;

    for (i = 0; i < 9; i++) {
      addFlyer(butterflySVG(), rand(46, 76),
        rand(stageW * 0.1, stageW * 0.8), rand(stageH * 0.35, stageH * 0.85),
        rand(-stageW * 0.3, stageW * 0.3), rand(-stageH * 0.55, -stageH * 0.15),
        rand(-25, 25), rand(1.8, 2.6), rand(0, 0.5));
    }

    for (i = 0; i < 3; i++) {
      addFlyer(fairySVG(), rand(70, 92),
        rand(stageW * 0.15, stageW * 0.75), rand(stageH * 0.5, stageH * 0.9),
        rand(-stageW * 0.25, stageW * 0.25), rand(-stageH * 0.6, -stageH * 0.3),
        rand(-12, 12), rand(2.2, 3), rand(0.1, 0.6));
    }

    for (i = 0; i < 18; i++) {
      addSpark(rand(0, stageW), rand(0, stageH), rand(14, 30), rand(0.9, 1.6), rand(0, 1.2));
    }
  }

  // One slow butterfly drifting across the page now and then
  setInterval(function () {
    if (document.hidden || busy || reduceMotion || document.body.classList.contains('viewer-open')) { return; }
    var fromLeft = Math.random() < 0.5;
    var y = rand(stageH * 0.15, stageH * 0.8);
    addFlyer(butterflySVG(), rand(40, 58),
      fromLeft ? -80 : stageW + 40, y,
      fromLeft ? stageW + 140 : -(stageW + 140), rand(-120, 120),
      0, rand(7, 10), 0);
  }, 9000);


  // ---------------------------------------------------------
  // 3. Keyboard and swipe
  // ---------------------------------------------------------
  document.addEventListener('keydown', function (event) {
    if (document.body.classList.contains('viewer-open')) { return; }   // the photo viewer handles its own keys
    if (isTyping()) { return; }                                         // don't turn pages while typing

    if (event.key === 'ArrowRight') { goTo(current + 1); }
    if (event.key === 'ArrowLeft')  { goTo(current - 1); }
  });

  // Swipe left / right with a finger
  var touchX = 0;
  var touchY = 0;

  // Things that have their own touch behaviour: swipes that start here don't turn the page
  function ignoresSwipe(el) {
    return !!el.closest('input, textarea, .gb-scroll, .viewer');
  }

  var swipeOk = true;

  stage.addEventListener('touchstart', function (event) {
    touchX = event.changedTouches[0].clientX;
    touchY = event.changedTouches[0].clientY;
    swipeOk = !ignoresSwipe(event.target);
  }, { passive: true });

  stage.addEventListener('touchend', function (event) {
    if (!swipeOk || document.body.classList.contains('viewer-open')) { return; }

    var dx = event.changedTouches[0].clientX - touchX;
    var dy = event.changedTouches[0].clientY - touchY;

    if (Math.abs(dx) < 60 || Math.abs(dy) > 90) { return; }   // too short or too sideways

    goTo(current + (dx < 0 ? 1 : -1));
  }, { passive: true });

});
