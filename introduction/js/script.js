// =========================================================
// script.js - small touches for the profile page
//  1. Fade-in when you scroll
//  2. Click a photo to see it bigger (lightbox)
//  3. "Back to top" button
// =========================================================

document.addEventListener('DOMContentLoaded', function () {

  // ---------- 1. Fade-in when you scroll ----------
  var fadeItems = document.querySelectorAll('.fade');

  if ('IntersectionObserver' in window) {
    var observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.remove('hidden');   // show it
          observer.unobserve(entry.target);          // only once
        }
      });
    }, { threshold: 0.15 });

    fadeItems.forEach(function (item) {
      item.classList.add('hidden');                  // hide it first
      observer.observe(item);
    });
  }
  // (If the browser is old, nothing is hidden, so everything still shows.)


  // ---------- 2. Click a photo to see it bigger ----------
  var zoomPhotos = document.querySelectorAll('.zoomable');

  function openLightbox(photo) {
    var box = document.createElement('div');
    box.className = 'lightbox';

    var bigPhoto = document.createElement('img');
    bigPhoto.src = photo.src;
    bigPhoto.alt = photo.alt;

    box.appendChild(bigPhoto);
    document.body.appendChild(box);

    // click anywhere to close
    box.addEventListener('click', closeLightbox);
  }

  function closeLightbox() {
    var box = document.querySelector('.lightbox');
    if (box) {
      box.remove();
    }
  }

  zoomPhotos.forEach(function (photo) {
    photo.addEventListener('click', function () {
      openLightbox(photo);
    });
  });

  // press the Esc key to close
  document.addEventListener('keydown', function (event) {
    if (event.key === 'Escape') {
      closeLightbox();
    }
  });


  // ---------- 3. Back to top button ----------
  var toTop = document.querySelector('.to-top');

  window.addEventListener('scroll', function () {
    if (window.scrollY > 500) {
      toTop.classList.add('show');
    } else {
      toTop.classList.remove('show');
    }
  });

});
