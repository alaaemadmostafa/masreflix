<?php
/*
 * config.php  -  shared helper functions (Member 1)
 * ------------------------------------------------
 * The "database" is a folder of JSON files (one file = one table,
 * one array item = one row, linked by id columns).
 * Every PHP page includes this file.
 */

// Folder that holds the table files (movies.json, genres.json, ...)
define('DATA_DIR', __DIR__ . '/../data/');

// All answers are JSON
header('Content-Type: application/json; charset=utf-8');

/**
 * Send a JSON answer and stop the script.
 * Every answer has the same shape:  { success, data, errors }
 *
 * @param bool  $success  true if the request worked
 * @param mixed $data     the result (list, record, message ...)
 * @param array $errors   field name => error message
 * @param int   $status   HTTP status code
 */
function send_json($success, $data = null, $errors = array(), $status = 200)
{
    http_response_code($status);
    echo json_encode(
        array('success' => $success, 'data' => $data, 'errors' => (object) $errors),
        JSON_UNESCAPED_UNICODE
    );
    exit;
}

/** Read one table file and return it as an array of rows. */
function read_table($name)
{
    $file = DATA_DIR . $name . '.json';
    if (!file_exists($file)) {
        return array();
    }
    $rows = json_decode(file_get_contents($file), true);
    return is_array($rows) ? $rows : array();
}

/** Write a whole table back to its file (locked, so two requests cannot clash). */
function write_table($name, $rows)
{
    $file = DATA_DIR . $name . '.json';
    $json = json_encode(array_values($rows), JSON_PRETTY_PRINT | JSON_UNESCAPED_UNICODE);
    return file_put_contents($file, $json, LOCK_EX) !== false;
}

/** Next free id for a table (highest id + 1). */
function next_id($rows)
{
    $max = 0;
    foreach ($rows as $row) {
        if ((int) $row['id'] > $max) {
            $max = (int) $row['id'];
        }
    }
    return $max + 1;
}

/** Read the JSON body that JavaScript sent with fetch(). */
function read_json_body()
{
    $body = json_decode(file_get_contents('php://input'), true);
    return is_array($body) ? $body : array();
}

/** Clean text before it is stored or sent back (prevents HTML/script injection). */
function clean($text)
{
    return htmlspecialchars(trim((string) $text), ENT_QUOTES, 'UTF-8');
}
