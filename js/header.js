/* header.js: the DVD header on index.html (disc carousel, TV screen, trailers). Member 3. */
(function () {
  'use strict';

  var DISCS = [
    { title: 'SPIDER-MAN: NO WAY HOME', meta: '2021 / 2H 28M', tagline: 'The multiverse is unleashed.', img: 'spiderman', video: 'JfVOs4VSpmA' },
    { title: 'AVENGERS: DOOMSDAY', meta: '2026 / TRAILER', tagline: 'A new age of doom begins.', img: 'doomsday', video: 'irVNGjRFZGk' },
    { title: 'THE DEVIL WEARS PRADA', meta: '2006 / 1H 49M', tagline: 'Everybody wants this.', img: 'prada', video: '6ZOZwUQKu3E' },
    { title: 'INTERSTELLAR', meta: '2014 / 2H 49M', tagline: 'Mankind was born on Earth. It was never meant to die here.', img: 'interstellar', video: 'zSWdZVtXT7E' },
    { title: 'X-MEN', meta: '2000 / 1H 44M', tagline: 'Trust a few. Fear the rest.', img: 'xmen', video: 'VNxwlx6etXI' }
  ];
  var TILTS = [-4.2, 2.6, -1.4, 3.8, 1.7];
  var DRAG_STEP = 140;

  var track = document.getElementById('disc-track');
  var screen = document.getElementById('tv-screen');
  var channel = document.getElementById('tv-channel');
  if (!track || !screen || !channel) { return; }

  var front = 0;          /* carousel position, may be fractional while dragging */
  var active = 0;         /* index of the loaded disc */
  var mode = 'trailer';   /* trailer, static or test */
  var slots = [];
  var noise = 0;
  var audio = null;

  function wrap(n) { return ((n % DISCS.length) + DISCS.length) % DISCS.length; }
  function poster(disc) { return 'assets/images/header/' + disc.img + '.jpg'; }

  function make(tag, className, text) {
    var element = document.createElement(tag);
    if (className) { element.className = className; }
    if (text) { element.appendChild(document.createTextNode(text)); }
    return element;
  }

  /* Short sounds made with Web Audio, like the preview. */
  function tone(frequency, seconds, type) {
    var Context = window.AudioContext || window.webkitAudioContext;
    if (!Context) { return; }
    if (!audio) { audio = new Context(); }
    var osc = audio.createOscillator();
    var gain = audio.createGain();
    osc.type = type;
    osc.frequency.value = frequency;
    gain.gain.setValueAtTime(0.03, audio.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.0001, audio.currentTime + seconds);
    osc.connect(gain);
    gain.connect(audio.destination);
    osc.start();
    osc.stop(audio.currentTime + seconds);
  }

  /* Place every disc on the ellipse around the front position. */
  function layout() {
    var radius = Math.min(150, track.clientWidth * 0.29);
    slots.forEach(function (slot, i) {
      var angle = (i - front) * (Math.PI * 2 / DISCS.length);
      var depth = (Math.cos(angle) + 1) / 2;
      slot.style.transform = 'translate(-50%, -50%) translate(' + (Math.sin(angle) * radius) + 'px, ' +
        (-(1 - depth) * 26) + 'px) rotate(' + TILTS[i] + 'deg) scale(' + (0.56 + 0.44 * depth) + ')';
      slot.style.zIndex = Math.round(depth * 100);
    });
  }

  function showInfo() {
    var disc = DISCS[active];
    document.getElementById('now-meta').textContent = disc.meta;
    document.getElementById('now-title').textContent = disc.title;
    document.getElementById('now-tagline').textContent = '\u201C' + disc.tagline + '\u201D';
    document.getElementById('now-link').href = 'https://youtu.be/' + disc.video;
    slots.forEach(function (slot, i) {
      slot.firstChild.firstChild.className = 'disc' + (i === active ? ' is-active' : '');
    });
  }

  /* The idle picture: poster, scan lines, play button and caption. */
  function showPoster() {
    var disc = DISCS[active];
    var button = make('button', 'screen-poster');
    var image = make('img');
    button.type = 'button';
    image.src = poster(disc);
    image.alt = '';
    button.appendChild(image);
    button.appendChild(make('span', 'scanlines'));
    button.appendChild(make('span', 'screen-play'));
    button.appendChild(make('span', 'screen-caption', 'SELECT FRONT DISC: ' + disc.title));
    button.setAttribute('aria-label', 'Play the trailer of ' + disc.title);
    button.addEventListener('click', play);
    screen.textContent = '';
    screen.appendChild(button);
  }

  function play() {
    var frame = make('iframe');
    window.clearInterval(noise);
    mode = 'trailer';
    frame.src = 'https://www.youtube-nocookie.com/embed/' + DISCS[active].video + '?autoplay=1&rel=0&playsinline=1';
    frame.title = DISCS[active].title + ' trailer';
    frame.setAttribute('allow', 'autoplay; encrypted-media; picture-in-picture');
    frame.setAttribute('allowfullscreen', 'allowfullscreen');
    screen.textContent = '';
    screen.appendChild(frame);
    tone(260, 0.3, 'sawtooth');
  }

  /* Static noise or the colour bar test card, drawn on a canvas. */
  function showSignal() {
    var canvas = make('canvas', 'screen-signal');
    var pen = canvas.getContext('2d');
    var colors = ['#f4e957', '#58d3cc', '#62d764', '#ce5bd1', '#e04d55', '#4a63d5'];
    canvas.width = 240;
    canvas.height = 180;
    screen.textContent = '';
    screen.appendChild(canvas);
    window.clearInterval(noise);

    if (mode === 'static') {
      noise = window.setInterval(function () {
        var data = pen.createImageData(240, 180);
        for (var i = 0; i < data.data.length; i += 4) {
          var value = Math.random() * 160;
          data.data[i] = value;
          data.data[i + 1] = value + 5;
          data.data[i + 2] = value + 14;
          data.data[i + 3] = 255;
        }
        pen.putImageData(data, 0, 0);
      }, 60);
      return;
    }
    colors.forEach(function (color, i) {
      pen.fillStyle = color;
      pen.fillRect(i * 40, 0, 40, 120);
    });
    pen.fillStyle = '#0b1020';
    pen.fillRect(0, 120, 240, 60);
    pen.fillStyle = '#fff';
    pen.font = '700 13px monospace';
    pen.textAlign = 'center';
    pen.fillText('CRT CALIBRATION / CH 03', 120, 154);
  }

  /* Browsing the discs interrupts the picture with static. */
  function interrupt() {
    if (mode === 'static') { return; }
    mode = 'static';
    showSignal();
    tone(110, 0.15, 'square');
  }

  function goTo(position, andPlay) {
    front = position;
    active = wrap(Math.round(position));
    layout();
    showInfo();
    if (andPlay) { play(); }
  }

  function step(direction) {
    interrupt();
    goTo(Math.round(front) + direction, false);
  }

  function choose(index) {
    var offset = wrap(index - Math.round(front));
    if (offset > DISCS.length / 2) { offset -= DISCS.length; }
    goTo(Math.round(front) + offset, true);
  }

  DISCS.forEach(function (disc, i) {
    var slot = make('div', 'disc-slot');
    var float = make('div', 'disc-float');
    var button = make('button', 'disc');
    button.type = 'button';
    button.setAttribute('aria-label', 'Load ' + disc.title);
    button.style.backgroundImage = 'url("' + poster(disc) + '")';
    button.appendChild(make('span', 'disc-shine'));
    button.appendChild(make('span', 'disc-hole'));
    /* Mouse and touch are handled by the track below. This covers the keyboard. */
    button.addEventListener('click', function (event) {
      if (event.detail === 0) { choose(i); }
    });
    float.appendChild(button);
    slot.appendChild(float);
    track.appendChild(slot);
    slots.push(slot);
  });

  /* Drag or swipe to turn the carousel. A click without movement loads the disc. */
  var drag = null;
  track.addEventListener('pointerdown', function (event) {
    var disc = event.target.closest('.disc-slot');
    drag = { x: event.clientX, start: front, moved: false, index: disc ? slots.indexOf(disc) : -1 };
    track.setPointerCapture(event.pointerId);
  });
  track.addEventListener('pointermove', function (event) {
    if (!drag) { return; }
    var distance = event.clientX - drag.x;
    if (!drag.moved && Math.abs(distance) < 6) { return; }
    if (!drag.moved) {
      drag.moved = true;
      track.className = 'disc-track is-held';
      interrupt();
    }
    front = drag.start - distance / DRAG_STEP;
    layout();
  });
  function release(event) {
    if (!drag) { return; }
    var done = drag;
    drag = null;
    track.className = 'disc-track';
    if (done.moved) {
      goTo(Math.round(front), false);
    } else if (event.type === 'pointerup' && done.index !== -1) {
      choose(done.index);
    }
  }
  track.addEventListener('pointerup', release);
  track.addEventListener('pointercancel', release);

  track.addEventListener('keydown', function (event) {
    if (event.key === 'ArrowRight') { event.preventDefault(); step(1); }
    if (event.key === 'ArrowLeft') { event.preventDefault(); step(-1); }
  });

  channel.addEventListener('click', function () {
    tone(180, 0.1, 'square');
    mode = mode === 'trailer' ? 'static' : (mode === 'static' ? 'test' : 'trailer');
    if (mode === 'trailer') {
      window.clearInterval(noise);
      showPoster();
    } else {
      showSignal();
    }
  });

  track.tabIndex = 0;
  track.setAttribute('aria-label', 'Movie disc carousel');
  window.addEventListener('resize', layout);
  layout();
  showInfo();
  showPoster();
})();
