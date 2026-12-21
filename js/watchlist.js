/* watchlist.js: lists the saved movies on watchlist.html. */
(function () {
  var status = document.getElementById('watchlist-status');
  var grid = document.getElementById('watchlist-grid');

  function render(movies) {
    var ids = movies.map(function (movie) { return Number(movie.id); });
    Ui.renderCards(grid, movies, ids, reload);
    Ui.setStatus(status, movies.length === 0 ? 'Your watchlist is empty.' : movies.length + ' saved movie(s).', '');
  }

  /* Load the list again after a change, so removed cards disappear. */
  function reload() {
    DataManager.getWatchlist()
      .then(function (answer) {
        if (answer.success) { render(answer.data); }
      })
      .catch(function () {
        Ui.setStatus(status, 'The server did not answer. Open the site through http://localhost.', 'fail');
      });
  }

  reload();
})();
