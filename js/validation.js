/*
 * validation.js: client-side validation module.
 * The three regular expressions match php/validate.php exactly,
 * so the browser and the server accept the same input.
 */
var Validation = (function () {
  var PATTERN_NAME = /^[\p{L}][\p{L} .'-]{1,49}$/u;
  var PATTERN_EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
  var PATTERN_MESSAGE = /^[\s\S]{10,500}$/;

  /* Return true when the text matches the pattern. */
  function matches(pattern, text) {
    return pattern.test(text);
  }

  /* Return an error text for one field, or an empty string when valid. */
  function checkName(value) {
    var name = value.trim();
    if (name === '') { return 'Please enter your name.'; }
    if (!matches(PATTERN_NAME, name)) { return "Name must be 2 to 50 letters (spaces, . ' - allowed)."; }
    return '';
  }

  function checkEmail(value) {
    var email = value.trim();
    if (email === '') { return 'Please enter your email.'; }
    if (!matches(PATTERN_EMAIL, email)) { return 'Please enter a valid email, like name@example.com.'; }
    return '';
  }

  function checkMessage(value) {
    var message = value.trim();
    if (message === '') { return 'Please write a message.'; }
    if (!matches(PATTERN_MESSAGE, message)) { return 'Message must be between 10 and 500 characters.'; }
    return '';
  }

  /* Check the whole form. Return an object: field name -> error text. */
  function validateContact(input) {
    var errors = {};
    var nameError = checkName(input.name || '');
    var emailError = checkEmail(input.email || '');
    var messageError = checkMessage(input.message || '');
    if (nameError !== '') { errors.name = nameError; }
    if (emailError !== '') { errors.email = emailError; }
    if (messageError !== '') { errors.message = messageError; }
    return errors;
  }

  return {
    checkName: checkName,
    checkEmail: checkEmail,
    checkMessage: checkMessage,
    validateContact: validateContact
  };
})();
