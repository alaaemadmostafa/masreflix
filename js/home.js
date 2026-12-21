/* home.js: fills the two movie rows on index.html. */
(function () {
  var status = document.getElementById('home-status');

  function showRow(containerId, section, savedIds) {
    return DataManager.getMovies({ section: section }).then(function (answer) {
      if (answer.success) {
        Ui.renderCards(document.getElementById(containerId), answer.data, savedIds);
      }
    });
  }

  Ui.loadSavedIds()
    .then(function (savedIds) {
      return Promise.all([
        showRow('trending-row', 'trending', savedIds),
        showRow('more-row', 'discover', savedIds)
      ]);
    })
    .catch(function () {
      Ui.setStatus(status, 'The movie list did not load. Open the site through http://localhost.', 'fail');
    });
})();
