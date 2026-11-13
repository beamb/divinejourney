/* Divine Journey Funeral Arrangements — front-end behavior.
 *
 * - Footer year
 * - Contact form: posts to FORM_ENDPOINT (FormSubmit) so submissions land in
 *   divinejourneyfa@gmail.com without a backend. Falls back to a mailto:
 *   draft if the endpoint is unreachable; the plain HTML action="mailto:..."
 *   covers the no-JavaScript case.
 *
 * FormSubmit note: the FIRST submission sends a one-time confirmation email
 * to divinejourneyfa@gmail.com — click the link in it once to activate.
 */
(function () {
  'use strict';

  /* ---- Config ---------------------------------------------------------- */
  var FORM_ENDPOINT = 'https://formsubmit.co/ajax/divinejourneyfa@gmail.com';
  var RECIPIENT = 'divinejourneyfa@gmail.com';
  var SUBJECT = 'New inquiry — Divine Journey website';

  /* ---- Footer year ------------------------------------------------------ */
  var yearEl = document.getElementById('year');
  if (yearEl) yearEl.textContent = String(new Date().getFullYear());

  /* ---- Contact form ----------------------------------------------------- */
  var form = document.getElementById('contact-form');
  var status = document.getElementById('form-status');
  var submitBtn = document.getElementById('contact-submit');

  function showStatus(kind, html) {
    if (!status) return;
    status.className = 'form__status is-visible form__status--' + kind;
    status.innerHTML = html;
  }

  function buildMailto(data) {
    var lines = [
      'Last name: ' + (data.get('last_name') || ''),
      'First name: ' + (data.get('first_name') || ''),
      'Email: ' + (data.get('email') || ''),
      'Phone: ' + (data.get('phone') || ''),
      '',
      'Message:',
      (data.get('message') || '')
    ];
    return 'mailto:' + RECIPIENT +
      '?subject=' + encodeURIComponent(SUBJECT) +
      '&body=' + encodeURIComponent(lines.join('\n'));
  }

  if (form && submitBtn) {
    form.addEventListener('submit', function (event) {
      event.preventDefault();

      if (!form.checkValidity()) {
        form.reportValidity();
        return;
      }

      // Honeypot: bots that fill the hidden field are dropped silently.
      if (form.querySelector('[name="_gotcha"]').value) return;

      var data = new FormData(form);
      data.append('_subject', SUBJECT);
      data.append('_template', 'table');
      data.append('_captcha', 'false');
      var email = (data.get('email') || '').toString().trim();
      if (email) data.append('_replyto', email);

      submitBtn.disabled = true;
      submitBtn.textContent = 'Sending…';
      showStatus('ok', 'Sending your message…');

      var controller = new AbortController();
      var timer = setTimeout(function () { controller.abort(); }, 15000);

      fetch(FORM_ENDPOINT, {
        method: 'POST',
        body: data,
        headers: { 'Accept': 'application/json' },
        signal: controller.signal
      })
        .then(function (res) {
          clearTimeout(timer);
          return res.json().catch(function () { return {}; }).then(function (json) {
            if (res.ok && (json.success === true || json.success === 'true')) {
              return { ok: true };
            }
            throw new Error(json.error || 'Submission failed');
          });
        })
        .then(function () {
          form.reset();
          showStatus('ok', 'Thank you — your message has been sent. We will be in touch with you shortly.');
        })
        .catch(function () {
          var mailto = buildMailto(data);
          showStatus(
            'error',
            'Your message could not be sent automatically. ' +
            'Please <a href="' + mailto + '">email us directly</a> instead — ' +
            'we will reply as soon as we can.'
          );
        })
        .finally(function () {
          submitBtn.disabled = false;
          submitBtn.textContent = 'Contact us';
        });
    });
  }
})();
