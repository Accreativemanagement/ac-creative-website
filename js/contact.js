// Sends the contact form to /api/lead (which forwards it to Follow Up Boss).
(function () {
  var form = document.querySelector('.contact-form');
  if (!form) return;
  var button = form.querySelector('button[type="submit"]');
  var status = document.getElementById('form-status');
  var buttonText = button.textContent;
  var sms = form.querySelector('[name="sms_consent"]');

  function show(message, kind) {
    status.textContent = message;
    status.className = 'form-status form-status--' + kind;
  }

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    if (!form.reportValidity()) return;

    var body = new FormData(form);
    if (sms && !sms.checked) body.delete('sms_consent');

    button.disabled = true;
    button.textContent = 'Sending…';
    show('', 'idle');

    fetch(form.action, { method: 'POST', body: body, headers: { accept: 'application/json' } })
      .then(function (res) { return res.json().catch(function () { return { ok: false }; }); })
      .then(function (result) {
        if (result.ok) {
          form.reset();
          show("Thanks! I'll reply today with your estimated savings.", 'ok');
        } else {
          show(result.error || 'Something went wrong. Please call or email me instead.', 'error');
        }
      })
      .catch(function () {
        show('Something went wrong. Please call (720) 954-5362 or email me instead.', 'error');
      })
      .then(function () {
        button.disabled = false;
        button.textContent = buttonText;
      });
  });
})();
