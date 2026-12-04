/**
 * Ciro Co. Global Mail Utility (Pure Client-Side JS via FormSubmit AJAX)
 * Sends table reservation notifications directly to cirocoindia@gmail.com
 * without requiring any backend server or third-party setup.
 */
(function (global) {
  'use strict';

  var RECIPIENT_EMAIL = 'cirocoindia@gmail.com';
  var FORMSUBMIT_AJAX_URL = 'https://formsubmit.co/ajax/' + RECIPIENT_EMAIL;

  function formatVibe(vibe) {
    if (vibe === 'both') return 'Both Worlds (Italian & Mexican)';
    return vibe ? String(vibe).toUpperCase() + ' FOCUS' : 'STANDARD';
  }

  function formatDateDisplay(dateStr) {
    try {
      return new Date(dateStr).toLocaleDateString('en-IN', {
        weekday: 'long',
        year: 'numeric',
        month: 'long',
        day: 'numeric',
      });
    } catch {
      return dateStr;
    }
  }

  async function sendReservation(data) {
    if (!data || !data.name || !data.phone || !data.date || !data.time) {
      return {
        success: false,
        error: 'Missing required reservation fields.',
      };
    }

    var guestsLabel = data.guests === '1' ? '1 Guest' : data.guests + ' Guests';
    var formattedDate = formatDateDisplay(data.date);
    var subject =
      '🛎️ New Table Reservation: ' +
      data.name +
      ' (' +
      guestsLabel +
      ') — ' +
      formattedDate +
      ' at ' +
      data.time;

    var payload = {
      'CIRO CO. • RESERVATION': 'NEW BOOKING CONFIRMED',
      '📅 Schedule': formattedDate + ' at ' + data.time,
      '👥 Party Size': guestsLabel,
      '👤 Guest Name': data.name,
      '📞 Phone / Call': '+91 ' + data.phone,
      '✉️ Guest Email': data.email && data.email.trim() ? data.email.trim() : 'Not provided',
      '✨ Dining Vibe': formatVibe(data.vibe),
      '🕒 Received At': new Date().toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' }) + ' IST',
      _subject: subject,
      _template: 'box',
      _captcha: 'false',
    };

    if (data.email && data.email.trim()) {
      payload._replyto = data.email.trim();
    }

    try {
      var response = await fetch(FORMSUBMIT_AJAX_URL, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
        },
        body: JSON.stringify(payload),
      });

      var result = await response.json().catch(function () {
        return {};
      });

      var isSuccess =
        response.ok &&
        (result.success === true || result.success === 'true');

      if (!isSuccess) {
        return {
          success: false,
          error:
            result.message ||
            'Mail dispatch failed (status ' + response.status + ')',
          needsActivation:
            typeof result.message === 'string' &&
            result.message.toLowerCase().indexOf('activat') !== -1,
        };
      }

      return {
        success: true,
        message: result.message || 'Reservation email sent to ' + RECIPIENT_EMAIL,
      };
    } catch (err) {
      return {
        success: false,
        error: (err && err.message) || 'Network error while sending reservation email',
      };
    }
  }

  global.CiroMail = {
    recipient: RECIPIENT_EMAIL,
    endpoint: FORMSUBMIT_AJAX_URL,
    sendReservation: sendReservation,
  };

  global.sendReservationMail = sendReservation;
})(typeof window !== 'undefined' ? window : globalThis);
