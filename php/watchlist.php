<?php
/*
 * watchlist.php  -  the visitor's saved movies (Member 1)
 * -------------------------------------------------------
 * There are no accounts, so each browser gets its own list through a PHP session.
 *
 * GET  php/watchlist.php                                   -> list saved movies
 * POST php/watchlist.php  {"action":"add","movie_id":3}    -> save a movie
 * POST php/watchlist.php  {"action":"remove","movie_id":3} -> remove a movie
 */
require __DIR__ . '/config.php';
require __DIR__ . '/validate.php';

session_start();
$owner = session_id();

$movies    = read_table('movies');
$watchlist = read_table('watchlist');

/** Movie rows saved by this visitor. */
function saved_movies($watchlist, $movies, $owner)
{
    $ids = array();
    foreach ($watchlist as $row) {
        if ($row['session_id'] === $owner) {
            $ids[] = (int) $row['movie_id'];
        }
    }
    $list = array();
    foreach ($movies as $movie) {
        if (in_array((int) $movie['id'], $ids, true)) {
            $list[] = $movie;
        }
    }
    return $list;
}

// ---- list ------------------------------------------------------------------
if ($_SERVER['REQUEST_METHOD'] === 'GET') {
    send_json(true, saved_movies($watchlist, $movies, $owner));
}

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    send_json(false, null, array('request' => 'Use GET or POST for this page.'), 405);
}

// ---- add / remove ------------------------------------------------------------
$input    = read_json_body();
$action   = isset($input['action']) ? $input['action'] : '';
$movie_id = isset($input['movie_id']) ? $input['movie_id'] : '';

if ($action !== 'add' && $action !== 'remove') {
    send_json(false, null, array('action' => 'Action must be "add" or "remove".'), 400);
}
if (!is_valid_id($movie_id)) {
    send_json(false, null, array('movie_id' => 'Movie id must be a number.'), 400);
}
$movie_id = (int) $movie_id;

$exists = false;
foreach ($movies as $movie) {
    if ((int) $movie['id'] === $movie_id) {
        $exists = true;
    }
}
if (!$exists) {
    send_json(false, null, array('movie_id' => 'Movie not found.'), 404);
}

// is it already saved by this visitor?
$found_key = null;
foreach ($watchlist as $key => $row) {
    if ($row['session_id'] === $owner && (int) $row['movie_id'] === $movie_id) {
        $found_key = $key;
    }
}

if ($action === 'add') {
    if ($found_key === null) {
        $watchlist[] = array(
            'id'         => next_id($watchlist),
            'session_id' => $owner,
            'movie_id'   => $movie_id,
            'added_at'   => date('Y-m-d H:i:s')
        );
        write_table('watchlist', $watchlist);
    }
} else { // remove
    if ($found_key !== null) {
        unset($watchlist[$found_key]);
        write_table('watchlist', $watchlist);
        $watchlist = array_values($watchlist);
    }
}

send_json(true, saved_movies($watchlist, $movies, $owner));
