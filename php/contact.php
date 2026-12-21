<?php
/*
 * contact.php  -  contact form with server-side validation (Member 1)
 * -------------------------------------------------------------------
 * POST php/contact.php  {"name":"...","email":"...","message":"..."}
 *
 * Valid   -> message saved in the "messages" table, success = true
 * Invalid -> success = false and errors = { field: "friendly message" }
 */
require __DIR__ . '/config.php';
require __DIR__ . '/validate.php';

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    send_json(false, null, array('request' => 'Use POST for this page.'), 405);
}

$input  = read_json_body();
$errors = validate_contact($input);

if (count($errors) > 0) {
    send_json(false, null, $errors, 422);
}

$messages   = read_table('messages');
$messages[] = array(
    'id'      => next_id($messages),
    'name'    => clean($input['name']),
    'email'   => clean($input['email']),
    'message' => clean($input['message']),
    'sent_at' => date('Y-m-d H:i:s')
);

if (!write_table('messages', $messages)) {
    send_json(false, null, array('request' => 'Could not save your message. Please try again.'), 500);
}

send_json(true, 'Thank you! Your message was sent.');
