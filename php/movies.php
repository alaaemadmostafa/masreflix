<?php
/*
 * movies.php  -  movie list, search, genre filter, single movie (Member 1)
 * -----------------------------------------------------------------------
 * GET php/movies.php                      -> all movies
 * GET php/movies.php?search=spider        -> title contains "spider"
 * GET php/movies.php?genre=1,3            -> movies in genre id 1 or 3
 * GET php/movies.php?section=trending     -> movies of one home-page row
 * GET php/movies.php?id=4                 -> one movie (details page)
 */
require __DIR__ . '/config.php';
require __DIR__ . '/validate.php';

if ($_SERVER['REQUEST_METHOD'] !== 'GET') {
    send_json(false, null, array('request' => 'Use GET for this page.'), 405);
}

$movies = read_table('movies');
$genres = read_table('genres');

// Genre id -> genre name, so each movie can show its genre names
$genre_names = array();
foreach ($genres as $g) {
    $genre_names[$g['id']] = $g['name'];
}

/** Add a readable "genres" list to a movie row. */
function with_genre_names($movie, $genre_names)
{
    $names = array();
    foreach ($movie['genre_ids'] as $gid) {
        if (isset($genre_names[$gid])) {
            $names[] = $genre_names[$gid];
        }
    }
    $movie['genres'] = $names;
    return $movie;
}

// ---- one movie (details page) ---------------------------------------------
if (isset($_GET['id'])) {
    if (!is_valid_id($_GET['id'])) {
        send_json(false, null, array('id' => 'Movie id must be a number.'), 400);
    }
    foreach ($movies as $movie) {
        if ((int) $movie['id'] === (int) $_GET['id']) {
            send_json(true, with_genre_names($movie, $genre_names));
        }
    }
    send_json(false, null, array('id' => 'Movie not found.'), 404);
}

// ---- list with optional filters -------------------------------------------
$search = isset($_GET['search']) ? trim($_GET['search']) : '';
$wanted_genres = array();
if (isset($_GET['genre']) && $_GET['genre'] !== '') {
    foreach (explode(',', $_GET['genre']) as $gid) {
        if (is_valid_id($gid)) {
            $wanted_genres[] = (int) $gid;
        }
    }
}
$section = isset($_GET['section']) ? trim($_GET['section']) : '';

$result = array();
foreach ($movies as $movie) {
    // search filter (case-insensitive, also checks the Arabic/alias titles)
    if ($search !== '') {
        $haystack = $movie['title'] . ' ' . implode(' ', $movie['alias']);
        // /i = ignore case, /u = understand Arabic and other Unicode letters
        if (!preg_match('/' . preg_quote($search, '/') . '/iu', $haystack)) {
            continue;
        }
    }
    // genre filter (movie must have at least one of the chosen genres)
    if (count($wanted_genres) > 0 && count(array_intersect($wanted_genres, $movie['genre_ids'])) === 0) {
        continue;
    }
    // home-page row filter
    if ($section !== '' && $movie['section'] !== $section) {
        continue;
    }
    $result[] = with_genre_names($movie, $genre_names);
}

send_json(true, $result);
