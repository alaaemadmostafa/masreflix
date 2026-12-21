/* discover.js: search box and genre filter on discover.html. */
(function () {
  var form = document.getElementById('search-form');
  var input = document.getElementById('search-input');
  var genreList = document.getElementById('genre-list');
  var results = document.getElementById('results');
  var count = document.getElementById('result-count');
  var savedIds = [];

  /* Return the ids of the ticked genre boxes. */
  function selectedGenres() {
    var boxes = genreList.getElementsByTagName('input');
    var ids = [];
    for (var i = 0; i < boxes.length; i++) {
      if (boxes[i].checked) { ids.push(boxes[i].value); }
    }
    return ids;
  }

  function search() {
    DataManager.getMovies({ search: input.value, genre: selectedGenres() })
      .then(function (answer) {
        if (!answer.success) {
          Ui.setStatus(count, 'Search failed.', 'fail');
          return;
        }
        Ui.renderCards(results, answer.data, savedIds);
        Ui.setStatus(count, answer.data.length + ' movie(s) found.', '');
      })
      .catch(function () {
        Ui.setStatus(count, 'The server did not answer. Open the site through http://localhost.', 'fail');
      });
  }

  /* Build one checkbox with its label. */
  function addGenre(genre) {
    var label = document.createElement('label');
    var box = document.createElement('input');
    box.type = 'checkbox';
    box.value = genre.id;
    box.addEventListener('change', search);
    label.appendChild(box);
    label.appendChild(document.createTextNode(' ' + genre.name));
    genreList.appendChild(label);
  }

  form.addEventListener('submit', function (event) {
    event.preventDefault();
    search();
  });
  form.addEventListener('reset', function () {
    window.setTimeout(search, 0);
  });

  fetch('data/genres.json')
    .then(function (response) { return response.json(); })
    .then(function (genres) { genres.forEach(addGenre); })
    .then(Ui.loadSavedIds)
    .then(function (ids) { savedIds = ids; search(); })
    .catch(function () {
      Ui.setStatus(count, 'The genres did not load. Open the site through http://localhost.', 'fail');
    });
})();
