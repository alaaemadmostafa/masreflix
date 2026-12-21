/* details.js: shows one movie on details.html, chosen by ?id= in the address. */
(function () {
  var status = document.getElementById('details-status');
  var box = document.getElementById('details');
  var button = document.getElementById('details-watchlist');
  var isSaved = false;

  function show(movie) {
    document.title = 'MASREFLIX | ' + movie.title;
    var poster = document.getElementById('details-poster');
    poster.src = movie.poster;
    poster.alt = 'Poster of ' + movie.title;
    document.getElementById('details-title').textContent = movie.title;
    document.getElementById('details-meta').textContent = movie.year + ' | Rating ' + movie.rating;
    document.getElementById('details-genres').textContent = movie.genres.join(', ');
    document.getElementById('details-storyline').textContent = movie.storyline;
    box.className = 'details';
    status.textContent = '';
  }

  var id = Ui.queryParam('id');
  if (id === null || !/^[0-9]{1,6}$/.test(id)) {
    Ui.setStatus(status, 'No movie selected. Choose one on the search page.', 'fail');
    return;
  }

  Promise.all([DataManager.getMovieById(id), Ui.loadSavedIds()])
    .then(function (parts) {
      var answer = parts[0];
      if (!answer.success) {
        Ui.setStatus(status, answer.errors.id || 'Movie not found.', 'fail');
        return;
      }
      isSaved = parts[1].indexOf(Number(id)) !== -1;
      Ui.setButtonState(button, isSaved);
      show(answer.data);
    })
    .catch(function () {
      Ui.setStatus(status, 'The server did not answer. Open the site through http://localhost.', 'fail');
    });

  button.addEventListener('click', function () {
    Ui.toggleWatchlist(id, isSaved).then(function (answer) {
      if (answer.success) {
        isSaved = answer.data.some(function (row) { return Number(row.id) === Number(id); });
        Ui.setButtonState(button, isSaved);
      }
    });
  });
})();
