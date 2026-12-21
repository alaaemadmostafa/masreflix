<?php
/*
 * validate.php  -  server-side validation with regular expressions (Member 1)
 * ---------------------------------------------------------------------------
 * The SAME rules must be used in the JavaScript file (Member 3), so the
 * browser and the server always agree.
 *
 *   name    : 2 to 50 characters, letters / spaces / . ' -   (Arabic letters allowed)
 *   email   : something@something.something
 *   message : 10 to 500 characters
 */

define('PATTERN_NAME',    '/^[\p{L}][\p{L} .\'-]{1,49}$/u');
define('PATTERN_EMAIL',   '/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/');
define('PATTERN_MESSAGE', '/^.{10,500}$/su');
define('PATTERN_ID',      '/^[0-9]{1,6}$/');

/**
 * Validate the contact form.
 *
 * @param  array $input  array with keys name, email, message
 * @return array         field => message (empty array means everything is valid)
 */
function validate_contact($input)
{
    $errors = array();

    $name    = isset($input['name'])    ? trim((string) $input['name'])    : '';
    $email   = isset($input['email'])   ? trim((string) $input['email'])   : '';
    $message = isset($input['message']) ? trim((string) $input['message']) : '';

    if ($name === '') {
        $errors['name'] = 'Please enter your name.';
    } elseif (!preg_match(PATTERN_NAME, $name)) {
        $errors['name'] = 'Name must be 2 to 50 letters (spaces, . \' - allowed).';
    }

    if ($email === '') {
        $errors['email'] = 'Please enter your email.';
    } elseif (!preg_match(PATTERN_EMAIL, $email)) {
        $errors['email'] = 'Please enter a valid email, like name@example.com.';
    }

    if ($message === '') {
        $errors['message'] = 'Please write a message.';
    } elseif (!preg_match(PATTERN_MESSAGE, $message)) {
        $errors['message'] = 'Message must be between 10 and 500 characters.';
    }

    return $errors;
}

/** True if $value looks like a valid record id (digits only). */
function is_valid_id($value)
{
    return preg_match(PATTERN_ID, (string) $value) === 1;
}
