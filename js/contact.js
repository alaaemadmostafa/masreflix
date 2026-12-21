/* contact.js: client check, then AJAX send for contact.html. */
(function () {
  var form = document.getElementById('contact-form');
  var status = document.getElementById('contact-status');
  var fields = ['name', 'email', 'message'];

  /* Show or clear the error under each field. */
  function showErrors(errors) {
    fields.forEach(function (field) {
      var message = errors[field] || '';
      document.getElementById(field + '-error').textContent = message;
      document.getElementById(field).className = message === '' ? '' : 'invalid';
    });
  }

  function readForm() {
    return {
      name: document.getElementById('name').value,
      email: document.getElementById('email').value,
      message: document.getElementById('message').value
    };
  }

  form.addEventListener('submit', function (event) {
    event.preventDefault();
    var input = readForm();
    var errors = Validation.validateContact(input);
    showErrors(errors);
    if (Object.keys(errors).length > 0) { return; }

    /* Same rules were checked above. The server checks again. */
    DataManager.sendMessage(input.name.trim(), input.email.trim(), input.message.trim())
      .then(function (answer) {
        if (answer.success) {
          Ui.setStatus(status, answer.data, 'ok');
          form.reset();
        } else {
          showErrors(answer.errors || {});
          Ui.setStatus(status, 'Please fix the fields marked above.', 'fail');
        }
      })
      .catch(function () {
        Ui.setStatus(status, 'The server did not answer. Open the site through http://localhost.', 'fail');
      });
  });

  /* Check each field when the visitor leaves it. */
  fields.forEach(function (field) {
    document.getElementById(field).addEventListener('blur', function () {
      var errors = Validation.validateContact(readForm());
      var one = {};
      if (errors[field]) { one[field] = errors[field]; }
      document.getElementById(field + '-error').textContent = one[field] || '';
      this.className = one[field] ? 'invalid' : '';
    });
  });
})();
