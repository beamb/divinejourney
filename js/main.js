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
  /* Swap this one URL to change form provider (see README.md → "Choosing the
   * form provider"). Only formsubmit.co gets the provider-specific fields. */
  var FORM_ENDPOINT = 'https://formsubmit.co/ajax/divinejourneyfa@gmail.com';
  var IS_FORMSUBMIT = FORM_ENDPOINT.indexOf('formsubmit.co') !== -1;
  var RECIPIENT = 'divinejourneyfa@gmail.com'; // used by the mailto: fallback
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

  function escapeHtml(s) {
    return String(s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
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
      if (IS_FORMSUBMIT) {
        data.append('_subject', SUBJECT);
        data.append('_template', 'table');
        // Captcha ON (FormSubmit default). Their docs recommend keeping it:
        // disabling it triggers stricter bot rate-limiting on their side.
        data.append('_captcha', 'true');
        var email = (data.get('email') || '').toString().trim();
        if (email) data.append('_replyto', email);
      }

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
            // Surface the server's own reason (e.g. "open through a web
            // server" or "confirm your email") instead of a generic failure.
            throw new Error(json.message || json.error || ('HTTP ' + res.status));
          });
        })
        .then(function () {
          form.reset();
          showStatus('ok', 'Thank you — your message has been sent. We will be in touch with you shortly.');
        })
        .catch(function (err) {
          var reason = err && err.message ? ' (' + escapeHtml(err.message) + ')' : '';
          var mailto = buildMailto(data);
          showStatus(
            'error',
            'Your message could not be sent automatically' + reason + '. ' +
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
