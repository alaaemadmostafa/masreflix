/*
 * ui.js: shared helpers for every page.
 * Builds movie cards with DOM methods, so movie text never runs as HTML.
 */
var Ui = (function () {

  /* Read one value from the page address, for example details.html?id=4. */
  function queryParam(name) {
    return new URLSearchParams(window.location.search).get(name);
  }

  /* Write a status line. Type is "ok", "fail" or empty. */
  function setStatus(element, text, type) {
    element.textContent = text;
    element.className = 'status' + (type ? ' ' + type : '');
  }

  /* Create one element with a class and text. */
  function makeElement(tag, className, text) {
    var element = document.createElement(tag);
    if (className) { element.className = className; }
    if (text !== undefined) { element.textContent = text; }
    return element;
  }

  /* Set the label and style of a watchlist button. */
  function setButtonState(button, saved) {
    button.textContent = saved ? 'In watchlist' : 'Add to watchlist';
    button.className = saved ? 'btn saved' : 'btn';
  }

  /* Add or remove one movie on the server. Return a promise of the new list. */
  function toggleWatchlist(movieId, isSaved) {
    if (isSaved) { return DataManager.removeFromWatchlist(movieId); }
    return DataManager.addToWatchlist(movieId);
  }

  /*
   * Build a movie card.
   * movie: a row from php/movies.php
   * savedIds: array of movie ids in the watchlist
   * onChange: function called with the new list of saved ids
   */
  function createCard(movie, savedIds, onChange) {
    var card = makeElement('div', 'card');

    var link = document.createElement('a');
    link.href = 'details.html?id=' + encodeURIComponent(movie.id);
    var poster = document.createElement('img');
    poster.src = movie.poster;
    poster.alt = 'Poster of ' + movie.title;
    link.appendChild(poster);
    card.appendChild(link);

    var body = makeElement('div', 'card-body');
    var title = makeElement('a', 'card-title', movie.title);
    title.href = link.href;
    body.appendChild(title);
    body.appendChild(makeElement('div', 'card-meta', movie.year + ' | Rating ' + movie.rating));

    var button = document.createElement('button');
    button.type = 'button';
    setButtonState(button, savedIds.indexOf(Number(movie.id)) !== -1);
    button.addEventListener('click', function () {
      var isSaved = button.className.indexOf('saved') !== -1;
      toggleWatchlist(movie.id, isSaved).then(function (answer) {
        if (answer.success) {
          var ids = answer.data.map(function (row) { return Number(row.id); });
          setButtonState(button, ids.indexOf(Number(movie.id)) !== -1);
          if (onChange) { onChange(ids); }
        }
      });
    });
    body.appendChild(button);
    card.appendChild(body);
    return card;
  }

  /* Fill a container with cards. Return nothing. */
  function renderCards(container, movies, savedIds, onChange) {
    container.textContent = '';
    movies.forEach(function (movie) {
      container.appendChild(createCard(movie, savedIds, onChange));
    });
  }

  /* Load saved ids from the server. Return a promise of an array of numbers. */
  function loadSavedIds() {
    return DataManager.getWatchlist().then(function (answer) {
      return answer.success ? answer.data.map(function (row) { return Number(row.id); }) : [];
    });
  }

  return {
    queryParam: queryParam,
    setStatus: setStatus,
    makeElement: makeElement,
    setButtonState: setButtonState,
    toggleWatchlist: toggleWatchlist,
    createCard: createCard,
    renderCards: renderCards,
    loadSavedIds: loadSavedIds
  };
})();
