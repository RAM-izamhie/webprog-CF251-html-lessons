// =========================================================
// components.js - the Vue.js parts of the website
//
//  A component is a small, reusable piece of the page with its
//  own HTML (template), data and functions.
//
//  1. GalleryViewer  - the big photo window with left / right arrows
//  2. PhotoGallery   - the "Meet My Cats" and "Gallery" buttons (Hobbies page)
//  3. StarRating     - the 1 to 5 stars
//  4. GuestbookForm  - name / nickname + rating + comment
//  5. GuestbookEntry - one saved message
//  6. Guestbook      - puts the form and the messages together
//
// Vue itself is loaded in index.html (before this file).
// =========================================================

(function () {

  // If Vue did not load (for example no internet), stop here quietly.
  if (typeof Vue === 'undefined') {
    console.error('Vue.js did not load. Check your internet connection.');
    return;
  }

  var createApp = Vue.createApp;


  // ---------------------------------------------------------
  // 1. GalleryViewer - one album, one photo at a time
  // ---------------------------------------------------------
  var GalleryViewer = {
    props: ['photos', 'title'],
    emits: ['close'],

    data: function () {
      return { index: 0 };                       // which photo is showing
    },

    computed: {
      photo: function () { return this.photos[this.index]; },
      single: function () { return this.photos.length < 2; }
    },

    methods: {
      show: function (i) {
        var total = this.photos.length;
        this.index = (i + total) % total;        // loops around at both ends
      },
      next: function () { this.show(this.index + 1); },
      prev: function () { this.show(this.index - 1); },

      onKey: function (event) {
        if (event.key === 'ArrowRight') { this.next(); }
        if (event.key === 'ArrowLeft')  { this.prev(); }
        if (event.key === 'Escape')     { this.$emit('close'); }
      },

      // swipe with a finger
      onTouchStart: function (event) {
        this.touchX = event.changedTouches[0].clientX;
        this.touchY = event.changedTouches[0].clientY;
      },
      onTouchEnd: function (event) {
        var dx = event.changedTouches[0].clientX - this.touchX;
        var dy = event.changedTouches[0].clientY - this.touchY;
        if (Math.abs(dx) < 50 || Math.abs(dy) > 90) { return; }
        if (dx < 0) { this.next(); } else { this.prev(); }
      },

      // click on the dark area (not on the photo) to close
      onBackdrop: function (event) {
        if (event.target === this.$el || event.target.classList.contains('viewer-row')) {
          this.$emit('close');
        }
      }
    },

    mounted: function () {
      document.addEventListener('keydown', this.onKey);
      document.body.classList.add('viewer-open');        // tells script.js to pause page turning
      this.$refs.closeButton.focus();
    },

    unmounted: function () {
      document.removeEventListener('keydown', this.onKey);
      document.body.classList.remove('viewer-open');
    },

    template:
      '<div class="viewer" role="dialog" aria-modal="true" :aria-label="title + \' photos\'"' +
      '     @click="onBackdrop" @touchstart.passive="onTouchStart" @touchend.passive="onTouchEnd">' +
      '  <button class="viewer-close" type="button" ref="closeButton" aria-label="Close photos" @click="$emit(\'close\')">&times;</button>' +
      '  <div class="viewer-row">' +
      '    <button v-if="!single" class="round big viewer-prev" type="button" aria-label="Previous photo" @click="prev">&#8249;</button>' +
      '    <figure class="viewer-frame">' +
      '      <div class="viewer-photo">' +
      '        <transition name="photo" mode="out-in">' +
      '          <img :key="photo.src" :src="photo.src" :alt="photo.alt">' +
      '        </transition>' +
      '      </div>' +
      '      <figcaption>{{ photo.caption }}</figcaption>' +
      '    </figure>' +
      '    <button v-if="!single" class="round big viewer-next" type="button" aria-label="Next photo" @click="next">&#8250;</button>' +
      '  </div>' +
      '  <div class="viewer-dots" v-if="!single">' +
      '    <button v-for="(p, i) in photos" :key="p.src" type="button" class="viewer-dot"' +
      '            :class="{ \'is-on\': i === index }" :aria-label="\'Show photo \' + (i + 1)" @click="show(i)"></button>' +
      '  </div>' +
      '  <p class="viewer-count">{{ index + 1 }} / {{ photos.length }}</p>' +
      '</div>'
  };


  // ---------------------------------------------------------
  // 2. PhotoGallery - Hobbies page buttons + the viewer
  // ---------------------------------------------------------
  var PhotoGallery = {
    components: { 'gallery-viewer': GalleryViewer },

    data: function () {
      return {
        openKey: null,         // 'cats', 'gallery' or null (closed)
        opener: null,          // the button that opened it (to give focus back)
        albums: [
          {
            key: 'cats', label: 'Meet My Cats', tilt: 'tilt-left',
            photos: [
              { src: 'images/cat-ashton.jpg', alt: 'Ashton the cat stretching on its back', caption: 'Ashton' },
              { src: 'images/cat-lilly.jpg',  alt: 'Lilly the cat lying on her back',       caption: 'Lilly' }
            ]
          },
          {
            key: 'gallery', label: 'Gallery', tilt: 'tilt-right',
            photos: [
              { src: 'images/gallery-me.jpg',          alt: 'Roller skating at a neon-lit rink' },
              { src: 'images/gallery-cocktail.jpg',    alt: 'A cocktail on an orange table' },
              { src: 'images/gallery-food.jpg',        alt: 'A table full of pastries and sweets' },
              { src: 'images/gallery-sea.jpg',         alt: 'A rocky shore under a blue sky' },
              { src: 'images/about-ride.jpg',          alt: 'Two riders in helmets at sunset' },
              { src: 'images/about-road.jpg',          alt: 'A quiet road lined with trees' },
              { src: 'images/gallery-scooter.jpg',     alt: 'Posing on a black scooter on a tree-lined road' },
              { src: 'images/gallery-skates.jpg',      alt: 'Pink roller skates on a wooden floor' },
              { src: 'images/gallery-sunset-cafe.jpg', alt: 'Sunset view from a wooden cafe with lanterns' },
              { src: 'images/gallery-sunset-hill.jpg', alt: 'Sunset over green hills from a hilltop cafe' }
            ]
          }
        ]
      };
    },

    computed: {
      openAlbum: function () {
        var key = this.openKey;
        return this.albums.filter(function (a) { return a.key === key; })[0] || null;
      }
    },

    methods: {
      open: function (album, event) {
        this.opener = event.currentTarget;
        this.openKey = album.key;
      },
      close: function () {
        this.openKey = null;
        var button = this.opener;
        if (button) { this.$nextTick(function () { button.focus(); }); }
      }
    },

    // The viewer is teleported to #stage so it covers the whole book.
    template:
      '<div class="pill-row">' +
      '  <button v-for="a in albums" :key="a.key" class="pill" type="button" @click="open(a, $event)">{{ a.label }}</button>' +
      '</div>' +
      '<div class="polaroid-pair">' +
      '  <button v-for="a in albums" :key="a.key" class="mini-polaroid" :class="a.tilt" type="button"' +
      '          :aria-label="\'Open \' + a.label" @click="open(a, $event)">' +
      '    <img :src="a.photos[0].src" alt="">' +
      '    <span>{{ a.label }}</span>' +
      '  </button>' +
      '</div>' +
      '<teleport to="#stage">' +
      '  <gallery-viewer v-if="openAlbum" :photos="openAlbum.photos" :title="openAlbum.label" @close="close"></gallery-viewer>' +
      '</teleport>'
  };


  // ---------------------------------------------------------
  // 3. StarRating - choose 1 to 5 stars
  //    (real radio buttons inside, so keyboard and screen readers work)
  // ---------------------------------------------------------
  var StarRating = {
    props: ['modelValue'],
    emits: ['update:modelValue'],

    data: function () {
      return {
        hover: 0,
        words: ['', 'Needs work', 'Okay', 'Good', 'Great', 'Amazing!']
      };
    },

    computed: {
      shown: function () { return this.hover || this.modelValue; }
    },

    template:
      '<fieldset class="stars">' +
      '  <legend>Your rating (1 to 5)</legend>' +
      '  <div class="stars-row" @mouseleave="hover = 0">' +
      '    <template v-for="n in 5" :key="n">' +
      '      <input class="sr-only" type="radio" name="rating" :id="\'star-\' + n" :value="n"' +
      '             :checked="modelValue === n" @change="$emit(\'update:modelValue\', n)">' +
      '      <label :for="\'star-\' + n" :class="{ on: n <= shown }" @mouseenter="hover = n">' +
      '        <span class="sr-only">{{ n }} out of 5</span><span aria-hidden="true">&#9733;</span>' +
      '      </label>' +
      '    </template>' +
      '    <span class="stars-word">{{ words[shown] }}</span>' +
      '  </div>' +
      '</fieldset>'
  };


  // ---------------------------------------------------------
  // 4. GuestbookForm
  // ---------------------------------------------------------
  var GuestbookForm = {
    components: { 'star-rating': StarRating },
    emits: ['add'],

    data: function () {
      return { name: '', rating: 0, comment: '', error: '', thanks: '', timer: null };
    },

    methods: {
      send: function () {
        var name = this.name.trim();
        var comment = this.comment.trim();

        // check everything is filled in
        if (!name)         { this.error = 'Please type your name or nickname.'; this.thanks = ''; return; }
        if (!this.rating)  { this.error = 'Please choose 1 to 5 stars.';        this.thanks = ''; return; }
        if (!comment)      { this.error = 'Please write a short comment.';      this.thanks = ''; return; }

        this.$emit('add', { name: name, rating: this.rating, comment: comment });

        this.thanks = 'Thank you, ' + name + '! Your message was added.';
        this.error = '';
        this.name = '';
        this.rating = 0;
        this.comment = '';

        clearTimeout(this.timer);
        var self = this;
        this.timer = setTimeout(function () { self.thanks = ''; }, 5000);
      }
    },

    unmounted: function () { clearTimeout(this.timer); },

    template:
      '<form class="gb-form" novalidate @submit.prevent="send">' +
      '  <h3>Sign my guestbook</h3>' +

      '  <div class="field">' +
      '    <label for="gb-name">Name or nickname</label>' +
      '    <input id="gb-name" type="text" maxlength="30" autocomplete="nickname" placeholder="e.g. Zham" v-model="name">' +
      '  </div>' +

      '  <star-rating v-model="rating"></star-rating>' +

      '  <div class="field">' +
      '    <label for="gb-comment">Comment <span class="count">{{ comment.length }}/200</span></label>' +
      '    <textarea id="gb-comment" rows="3" maxlength="200" placeholder="Say something nice..." v-model="comment"></textarea>' +
      '  </div>' +

      '  <p class="gb-status" aria-live="polite">' +
      '    <span v-if="error" class="gb-error">{{ error }}</span>' +
      '    <span v-else-if="thanks" class="gb-thanks">{{ thanks }}</span>' +
      '  </p>' +

      '  <button class="pill" type="submit">Sign guestbook</button>' +
      '</form>'
  };


  // ---------------------------------------------------------
  // 5. GuestbookEntry - one message
  // ---------------------------------------------------------
  var GuestbookEntry = {
    props: ['entry'],
    emits: ['remove'],

    computed: {
      stars: function () {
        return '★★★★★'.slice(0, this.entry.rating) +
               '☆☆☆☆☆'.slice(0, 5 - this.entry.rating);
      },
      date: function () {
        var d = new Date(this.entry.date);
        if (isNaN(d.getTime())) { return ''; }
        return d.toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' });
      }
    },

    template:
      '<li class="gb-entry">' +
      '  <div class="gb-entry-top">' +
      '    <strong class="gb-name">{{ entry.name }}</strong>' +
      '    <span class="gb-stars" role="img" :aria-label="\'Rated \' + entry.rating + \' out of 5\'">{{ stars }}</span>' +
      '  </div>' +
      '  <p class="gb-comment">{{ entry.comment }}</p>' +
      '  <div class="gb-entry-bottom">' +
      '    <span class="gb-date">{{ date }}</span>' +
      '    <button class="gb-delete" type="button" @click="$emit(\'remove\', entry.id)">Delete</button>' +
      '  </div>' +
      '</li>'
  };


  // ---------------------------------------------------------
  // 6. Guestbook - form on the left, messages on the right
  //    Messages are saved in this browser (localStorage).
  // ---------------------------------------------------------
  var STORAGE_KEY = 'zham-guestbook-v1';
  var MAX_ENTRIES = 50;

  function loadEntries() {
    try {
      var saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');
      if (!Array.isArray(saved)) { return []; }
      return saved.filter(function (e) {
        return e && typeof e.name === 'string' && typeof e.comment === 'string' &&
               e.rating >= 1 && e.rating <= 5;
      }).slice(0, MAX_ENTRIES);
    } catch (err) {
      return [];                                   // storage blocked or broken: start empty
    }
  }

  var Guestbook = {
    components: {
      'guestbook-form': GuestbookForm,
      'guestbook-entry': GuestbookEntry
    },

    data: function () {
      return { entries: loadEntries() };
    },

    computed: {
      count: function () { return this.entries.length; },
      average: function () {
        if (!this.entries.length) { return 0; }
        var sum = this.entries.reduce(function (total, e) { return total + e.rating; }, 0);
        return Math.round(sum / this.entries.length * 10) / 10;
      }
    },

    methods: {
      save: function () {
        try { localStorage.setItem(STORAGE_KEY, JSON.stringify(this.entries)); } catch (err) { /* ignore */ }
      },
      add: function (data) {
        this.entries.unshift({                      // newest first
          id: Date.now() + '-' + Math.floor(Math.random() * 1000),
          name: data.name,
          rating: data.rating,
          comment: data.comment,
          date: new Date().toISOString()
        });
        if (this.entries.length > MAX_ENTRIES) { this.entries.length = MAX_ENTRIES; }
        this.save();
      },
      remove: function (id) {
        this.entries = this.entries.filter(function (e) { return e.id !== id; });
        this.save();
      }
    },

    template:
      '<div class="gb-layout">' +
      '  <guestbook-form @add="add"></guestbook-form>' +

      '  <section class="gb-panel" aria-label="Guestbook messages">' +
      '    <header class="gb-head">' +
      '      <h3>Messages <span class="gb-total">({{ count }})</span></h3>' +
      '      <p v-if="count" class="gb-avg"><span aria-hidden="true">&#9733;</span> {{ average }} average</p>' +
      '    </header>' +
      '    <ul v-if="count" class="gb-list gb-scroll" tabindex="0" aria-label="Messages, newest first">' +
      '      <guestbook-entry v-for="e in entries" :key="e.id" :entry="e" @remove="remove"></guestbook-entry>' +
      '    </ul>' +
      '    <p v-else class="gb-empty">No messages yet. Be the first to sign!</p>' +
      '  </section>' +
      '</div>'
  };


  // ---------------------------------------------------------
  // Start the Vue apps (the mount points are in index.html)
  // ---------------------------------------------------------
  createApp({ components: { 'photo-gallery': PhotoGallery } }).mount('#gallery-app');
  createApp({ components: { 'guestbook': Guestbook } }).mount('#guestbook-app');

})();
