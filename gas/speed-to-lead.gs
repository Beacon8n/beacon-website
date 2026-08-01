// Speed to Lead — Google Apps Script
// Master source: bound to https://docs.google.com/spreadsheets/d/1sx54pGySoggkXDGBl9uFRKn0Q43RlvJkdS61P7TDqHA
//
// TO UPDATE THIS FILE:
//   1. Open the template sheet above
//   2. Extensions → Apps Script
//   3. Copy all code and paste it here, replacing everything below this header
//   4. Commit the change with the date and what changed
//
// Last synced: 2026-08-01 — confirmed byte-identical to GPM-Claude/Projects/P101_GAS_Templates/MASTER_AutoResponder.gs
// ─────────────────────────────────────────────────────────────────────────────

// =============================================================
// MASTER AUTO RESPONDER — Beacon Solutions
// Single script covering all reactive use cases:
//   · Contact Form / Website Inquiry
//   · Platform Notification (AppFolio, Calendly, Jobber, etc.)
//   · Job Application Acknowledger
//   · New Subscriber / Follower Welcome
//   · Referral Thank-You
//
// DEPLOYMENT MODES:
//   A) Manual  — open the Google Sheet, use the Auto Responder menu
//   B) Web App — deploy as Web App; Beacon website form POSTs to it
//
// PLACEHOLDER KEY
//   ★ REPLACE  — must be changed before going live
//   ◆ SAMPLE   — example showing correct format, replace with yours
//   ✓ KEEP     — engine code, do not modify
// =============================================================

var PROPS           = PropertiesService.getScriptProperties(); // ✓ KEEP
var VALID_FREQUENCIES = [1, 5, 10, 15, 30];                   // ✓ KEEP
var MAX_THREADS_PER_RUN = 25;  // ✓ KEEP — caps work per run so GAS never hits its 6-min limit
var QUOTA_WARN_AT       = 5;   // ✓ KEEP — send the heads-up alert when this few daily sends remain

var SETUP_ROWS = { // ✓ KEEP — row positions in Setup tab
  templateType: 3,
  staffEmail:   5,
  senderName:   6,
  cooldown:     7,
  frequency:    8,
  triggers: [
    { label: 11, subject: 12, variables: 13, body: 14 },
    { label: 17, subject: 18, variables: 19, body: 20 },
    { label: 23, subject: 24, variables: 25, body: 26 },
    { label: 29, subject: 30, variables: 31, body: 32 },
    { label: 35, subject: 36, variables: 37, body: 38 },
  ]
};

// =============================================================
// TEMPLATE CONFIGS
// Each template defines sample content and usage instructions.
// The engine (autoResponder) is identical for all types.
// =============================================================
var TEMPLATE_CONFIGS = {

  'contact-form': {
    title:    'Contact Form / Website Inquiry',
    logLabel: 'Lead',
    sampleTriggers: [
      {
        label:   'new-contact-form',
        subject: 'Thanks for reaching out — we\'ll be in touch within one business day',
        body:
          'Hi {{FIRST_NAME}},\n\n' +
          'We received your message and will follow up within one business day.\n\n' +
          'In the meantime, feel free to learn more:\n' +
          '[Visit Our Website](https://your-website.com)\n\n' +
          'Thanks,\n' +
          '{{SENDER_NAME}}'
      },
      {
        label:   'pricing-request',
        subject: 'Pricing info — {{SENDER_NAME}}',
        body:
          'Hi {{FIRST_NAME}},\n\n' +
          'Thanks for your interest in our pricing. We\'ll follow up with details shortly.\n\n' +
          'Best,\n' +
          '{{SENDER_NAME}}'
      }
    ]
  },

  'platform-notification': {
    title:    'Platform Notification (AppFolio, Calendly, Jobber, QuickBooks, etc.)',
    logLabel: 'Contact',
    sampleTriggers: [
      {
        label:   'platform-notification',
        subject: 'We received your request — we\'ll follow up within 24 hours',
        body:
          'Hi {{FIRST_NAME}},\n\n' +
          'Your request has been received. Our team will follow up within 24 hours.\n\n' +
          'For urgent matters:\n' +
          '[Contact Us](https://your-website.com/contact)\n\n' +
          'Thank you,\n' +
          '{{SENDER_NAME}}'
      },
      {
        label:   'appointment-confirmed',
        subject: 'Your appointment is confirmed',
        body:
          'Hi {{FIRST_NAME}},\n\n' +
          'Your appointment is confirmed. We look forward to connecting.\n\n' +
          'If you need to reschedule, simply reply to this email.\n\n' +
          'Best,\n' +
          '{{SENDER_NAME}}'
      }
    ]
  },

  'job-application': {
    title:    'Job Application Acknowledger',
    logLabel: 'Applicant',
    sampleTriggers: [
      {
        label:   'job-application',
        subject: 'We received your application',
        body:
          'Hi {{FIRST_NAME}},\n\n' +
          'Thank you for applying. We review every application carefully.\n\n' +
          'If we\'d like to move forward, we\'ll be in touch within five business days.\n\n' +
          'Best regards,\n' +
          '{{SENDER_NAME}}'
      },
      {
        label:   'job-application-management',
        subject: 'Management role — application received',
        body:
          'Hi {{FIRST_NAME}},\n\n' +
          'Thank you for your interest in our management opening. We review applications on a rolling ' +
          'basis and will follow up within three business days if there\'s a fit.\n\n' +
          'Best,\n' +
          '{{SENDER_NAME}}'
      }
    ]
  },

  'subscriber-welcome': {
    title:    'New Subscriber / Follower Welcome',
    logLabel: 'Subscriber',
    sampleTriggers: [
      {
        label:   'new-subscriber',
        subject: 'Welcome — here\'s where to start',
        body:
          'Hi {{FIRST_NAME}},\n\n' +
          'Really glad you\'re here.\n\n' +
          'Most people start with this:\n' +
          '[Read the first issue](https://your-welcome-link.com)\n\n' +
          'Reply anytime — I read every message.\n\n' +
          '— {{SENDER_NAME}}'
      },
      {
        label:   'new-subscriber-paid',
        subject: 'You\'re in — here\'s everything',
        body:
          'Hi {{FIRST_NAME}},\n\n' +
          'You\'re now a member. Here\'s your full access:\n' +
          '[Member Portal](https://your-member-portal.com)\n\n' +
          'If anything\'s unclear, just reply.\n\n' +
          '— {{SENDER_NAME}}'
      }
    ]
  },

  'referral-thankyou': {
    title:    'Referral Thank-You',
    logLabel: 'Referral Source',
    sampleTriggers: [
      {
        label:   'referral-received',
        subject: 'Thank you for the referral',
        body:
          'Hi {{FIRST_NAME}},\n\n' +
          'Thank you so much for the referral — we truly appreciate your trust.\n\n' +
          'We\'ll reach out to your contact within 24 hours and keep you posted on next steps.\n\n' +
          'Warm regards,\n' +
          '{{SENDER_NAME}}'
      },
      {
        label:   'referral-followup',
        subject: 'Update on your referral',
        body:
          'Hi {{FIRST_NAME}},\n\n' +
          'Just a quick update — we\'ve made initial contact and things are moving forward.\n\n' +
          'Thank you again for thinking of us.\n\n' +
          'Best,\n' +
          '{{SENDER_NAME}}'
      }
    ]
  }

};


// =============================================================
// MENU
// =============================================================
function onOpen() {
  SpreadsheetApp.getUi()
    .createMenu('Auto Responder')
    .addItem('⚡ Activate from Setup Code', 'activateFromSetupCode')
    .addSeparator()
    .addItem('Activate / Update Settings', 'activateResponder')
    .addItem('Send Test Email (Trigger 1)', 'sendTestEmail')
    .addItem('Check Trigger Setup', 'checkAllTriggers')
    .addSeparator()
    .addItem('Deactivate', 'deactivateResponder')
    .addToUi();
}


// =============================================================
// INITIALIZE
// Reads TEMPLATE_TYPE from script properties (set by web app or
// manually in Setup tab). Builds all tabs with correct sample data.
// =============================================================
function initialize() {
  var ss           = SpreadsheetApp.getActiveSpreadsheet();
  var templateType = PROPS.getProperty('TEMPLATE_TYPE') || 'contact-form';
  buildSetupTab_(ss, templateType, '', '', null, null);
  ensureLeadSheet_(ss, TEMPLATE_CONFIGS[templateType].logLabel);
  buildInstructionsSheet_(ss, templateType);
  SpreadsheetApp.getUi().alert(
    'Ready to Configure',
    'Setup tab created.\n\n' +
    'Template: ' + TEMPLATE_CONFIGS[templateType].title + '\n\n' +
    'Replace every ★ REPLACE value, then click Auto Responder → Activate.',
    SpreadsheetApp.getUi().ButtonSet.OK
  );
}


// =============================================================
// ACTIVATE
// =============================================================
function activateResponder() {
  var ui    = SpreadsheetApp.getUi();
  var ss    = SpreadsheetApp.getActiveSpreadsheet();
  var sheet = ss.getSheetByName('Setup');

  if (!sheet) {
    if (ui.alert('No Setup Tab', 'This sheet hasn\'t been activated from a Setup Code yet. Build a blank Setup tab to configure manually instead?', ui.ButtonSet.YES_NO) === ui.Button.YES) {
      initialize();
    }
    return;
  }

  var staffEmail  = sheet.getRange(SETUP_ROWS.staffEmail, 2).getValue().toString().trim();
  var senderName  = sheet.getRange(SETUP_ROWS.senderName, 2).getValue().toString().trim();
  var cooldownMin = parseFloat(sheet.getRange(SETUP_ROWS.cooldown, 2).getValue()) || 15;
  var freqRaw     = parseInt(sheet.getRange(SETUP_ROWS.frequency, 2).getValue()) || 1;
  var frequency   = snapFrequency_(freqRaw);

  var errors = [];
  if (!staffEmail)                               errors.push('• Reply-To & Alert Email is required (row ' + SETUP_ROWS.staffEmail + ')');
  if (staffEmail && !isValidEmail_(staffEmail))  errors.push('• Reply-To & Alert Email is not a valid address');
  if (staffEmail && staffEmail.includes('your-'))errors.push('• Email is still a placeholder — replace it');
  if (!senderName)                               errors.push('• Sender Display Name is required (row ' + SETUP_ROWS.senderName + ')');

  if (errors.length) { ui.alert('Fix Before Activating', errors.join('\n'), ui.ButtonSet.OK); return; }

  PROPS.setProperty('STAFF_EMAIL',       staffEmail);
  PROPS.setProperty('SENDER_NAME',       senderName);
  PROPS.setProperty('COOLDOWN_SECONDS',  String(Math.round(cooldownMin * 60)));
  PROPS.setProperty('RUN_FREQUENCY',     String(frequency));

  var triggerCount = 0, skipped = [], matchWarnings = [];

  SETUP_ROWS.triggers.forEach(function(rows, idx) {
    var num      = idx + 1;
    var respName = sheet.getRange(rows.label, 2).getValue().toString().trim();
    if (!respName) return;

    var subject = sheet.getRange(rows.subject, 2).getValue().toString().trim();
    var bodyRaw = sheet.getRange(rows.body, 2).getValue().toString().trim();

    if (!subject) { skipped.push('• Trigger ' + num + ': missing Subject.'); return; }
    if (!bodyRaw) { skipped.push('• Trigger ' + num + ': missing Body.'); return; }
    if (bodyRaw.includes('your-') || bodyRaw.includes('★')) {
      skipped.push('• Trigger ' + num + ': body still has placeholder content — replace it first.');
      return;
    }

    triggerCount++;
    PROPS.setProperty('TRIGGER_' + triggerCount + '_NAME',    respName);
    PROPS.setProperty('TRIGGER_' + triggerCount + '_SUBJECT', subject);
    PROPS.setProperty('TRIGGER_' + triggerCount + '_BODY',    convertBodyToHtml_(bodyRaw));

    // Match criteria aren't editable from the sheet — they only come from
    // the website wizard. Leave whatever's already in Script Properties for
    // this slot (set by a prior Setup Code activation) alone; if there's
    // none, the trigger will be flagged as unconfigured at runtime.
    var m = matchFromProps_(triggerCount);
    if (!m.sender && !m.subjectContains && !m.bodyKeyword && !m.smart) {
      matchWarnings.push('• Trigger ' + num + ' ("' + respName + '"): no match criteria set — activate via the Beacon website wizard to configure matching, or it won\'t process any mail.');
    }
  });

  if (triggerCount === 0) {
    ui.alert('No Triggers Found', 'Fill in at least one trigger block (Response Name + Subject + Body) and try again.', ui.ButtonSet.OK);
    return;
  }

  PROPS.setProperty('TRIGGER_COUNT', String(triggerCount));
  deleteTriggers_();
  ScriptApp.newTrigger('autoResponder').timeBased().everyMinutes(frequency).create();
  ensureLeadSheet_(ss, TEMPLATE_CONFIGS[PROPS.getProperty('TEMPLATE_TYPE') || 'contact-form'].logLabel);

  var msg = triggerCount + ' trigger(s) activated. Running every ' + frequency + ' minutes.';
  if (freqRaw !== frequency) msg += '\n(Frequency adjusted to ' + frequency + ' — valid: 1, 5, 10, 15, 30.)';
  if (skipped.length)        msg += '\n\nSkipped:\n' + skipped.join('\n');
  if (matchWarnings.length)  msg += '\n\n⚠ Missing match criteria:\n' + matchWarnings.join('\n');

  ui.alert('Activated', msg, ui.ButtonSet.OK);
}


// =============================================================
// CORE ENGINE — runs on timer, processes all active triggers
// =============================================================
function autoResponder() {
  // Execution lock — if the previous run is still going, skip this one.
  // Prevents two overlapping runs from double-sending to the same person.
  var lock = LockService.getScriptLock();
  if (!lock.tryLock(0)) return;
  try {
    runResponder_();
  } finally {
    lock.releaseLock();
  }
}

function runResponder_() {
  var triggerCount = parseInt(PROPS.getProperty('TRIGGER_COUNT') || '0');
  if (triggerCount === 0) return;

  var staffEmail = PROPS.getProperty('STAFF_EMAIL');
  var senderName = PROPS.getProperty('SENDER_NAME');
  var cooldownMs = parseInt(PROPS.getProperty('COOLDOWN_SECONDS') || '900') * 1000;
  var ss         = SpreadsheetApp.getActiveSpreadsheet();
  var leadSheet  = ss.getSheetByName('Lead Log');

  // Quota guard. Gmail caps daily sends (100 consumer / 1,500 Workspace).
  // Warn the owner while there's still headroom to send the warning itself.
  var remaining = MailApp.getRemainingDailyQuota();
  if (remaining < QUOTA_WARN_AT) {
    if (sendQuotaAlert_(staffEmail, remaining)) remaining--;
  }
  if (remaining < 1) return;  // truly out — leave everything unread for the next run

  var sentLog = readSentLog_();  // durable dedup record (survives cache eviction)
  var now     = Date.now();
  var newRows = [];              // log rows, written to the sheet in one batch

  for (var t = 1; t <= triggerCount; t++) {
    var name         = PROPS.getProperty('TRIGGER_' + t + '_NAME');
    var subject      = PROPS.getProperty('TRIGGER_' + t + '_SUBJECT');
    var bodyTemplate = PROPS.getProperty('TRIGGER_' + t + '_BODY');
    if (!name) continue;

    var match = matchFromProps_(t);
    if (match.smart) continue;  // Smart Match isn't live — Beacon configures these manually

    var queryParts = buildSearchQuery_(match);
    if (queryParts.length < 2) { sendUnconfiguredTriggerAlert_(name, t, staffEmail); continue; }

    var threads = GmailApp.search(queryParts.join(' '), 0, MAX_THREADS_PER_RUN);

    for (var i = 0; i < threads.length; i++) {
      if (remaining < 1) break;  // out of quota mid-run — leave the rest untouched for next time

      var thread      = threads[i];
      var messages    = thread.getMessages();
      var lastMessage = messages[messages.length - 1];

      if (!lastMessage.isUnread()) { thread.moveToArchive(); continue; }

      var fromHeader   = lastMessage.getFrom();
      var contactEmail = extractEmail_(lastMessage.getReplyTo()) || extractEmail_(fromHeader);

      if (!contactEmail || !isValidEmail_(contactEmail)) {
        thread.markRead(); thread.moveToArchive(); continue;
      }

      var nameRaw   = fromHeader.replace(/<[^>]+>/, '').trim().replace(/"/g, '').trim();
      var firstName = nameRaw.split(' ')[0];
      if (!firstName || firstName.includes('@')) firstName = 'there';

      var key      = 't' + t + '_' + contactEmail.toLowerCase();
      var lastSent = sentLog[key] || 0;

      if (now - lastSent > cooldownMs) {
        GmailApp.sendEmail(contactEmail, subject, '', {
          htmlBody: bodyTemplate.replace(/\{\{FIRST_NAME\}\}/g, firstName),
          name: senderName, replyTo: staffEmail
        });
        sentLog[key] = now;
        remaining--;
        newRows.push([new Date(), name, contactEmail, nameRaw, lastMessage.getSubject()]);
      }

      thread.markRead();
      thread.moveToArchive();
    }
  }

  // One write for the log sheet, one for the dedup record.
  if (newRows.length && leadSheet) {
    leadSheet.getRange(leadSheet.getLastRow() + 1, 1, newRows.length, newRows[0].length).setValues(newRows);
  }
  writeSentLog_(sentLog, cooldownMs);
}


// =============================================================
// WEB APP ENTRY POINT
// POST from Beacon website form → auto-configures and activates
// the responder without any manual sheet interaction.
//
// Expected JSON body:
// {
//   "templateType": "contact-form",   (see TEMPLATE_CONFIGS keys)
//   "staffEmail":   "you@domain.com",
//   "senderName":   "Your Business Name",
//   "cooldown":     15,               (optional, minutes)
//   "frequency":    5,                (optional, minutes)
//   "triggers": [                     (the user's final, edited copy)
//     { "label": "new-contact-form", "subject": "...", "body": "..." }
//   ]
// }
//
// The website form sends the user's own edited copy in "triggers".
// We never auto-activate placeholder sample text — see resolution below.
//
// Returns JSON: { success, message, sheetUrl, triggerCount }
// =============================================================
// Shared activation core. Used by BOTH the web app (doPost) and the
// "Activate from Setup Code" menu item, so the logic is identical in both
// paths. Runs in whatever spreadsheet is active — which, for the template-
// copy delivery model, is the client's OWN copy in their OWN account.
// Returns a plain result object: { success, error } or
// { success:true, triggerCount, sheetUrl, message, nextStep }.
function applyConfig_(params) {
  var templateType = (params.templateType || 'contact-form').toString().trim();
  var staffEmail   = (params.staffEmail   || '').toString().trim();
  var senderName   = (params.senderName   || '').toString().trim();
  var cooldown     = parseFloat(params.cooldown  || 15);
  var frequency    = snapFrequency_(parseInt(params.frequency || 1));

  if (!staffEmail || !isValidEmail_(staffEmail)) return { success: false, error: 'A valid email address is required.' };
  if (!senderName)                               return { success: false, error: 'Sender display name is required.' };
  if (!TEMPLATE_CONFIGS[templateType])           return { success: false, error: 'Unknown template type: ' + templateType };

  var config = TEMPLATE_CONFIGS[templateType];

  // Activate exactly the user's edited copy — never the placeholder samples.
  var rawTriggers = Array.isArray(params.triggers) ? params.triggers : [];
  if (!rawTriggers.length) return { success: false, error: 'No response content received. Add at least one response before activating.' };

  var triggers = [];
  for (var idx = 0; idx < rawTriggers.length; idx++) {
    var raw     = rawTriggers[idx] || {};
    var label   = (raw.label   || '').toString().trim();
    var subject = (raw.subject || '').toString().replace(/\{\{SENDER_NAME\}\}/g, senderName).trim();
    var body    = (raw.body    || '').toString().replace(/\{\{SENDER_NAME\}\}/g, senderName).trim();

    if (!label || !subject || !body) continue;  // skip blocks left incomplete

    if (body.indexOf('your-') !== -1 || subject.indexOf('your-') !== -1) {
      return { success: false, error: 'Response ' + (idx + 1) + ' still contains a placeholder link (your-...). Replace it with your real URL before activating.' };
    }
    triggers.push({ label: label, subject: subject, body: body, match: raw.match || null });
  }

  if (!triggers.length) return { success: false, error: 'Each response needs a name, a subject, and a body.' };

  PROPS.setProperty('TEMPLATE_TYPE',    templateType);
  PROPS.setProperty('STAFF_EMAIL',      staffEmail);
  PROPS.setProperty('SENDER_NAME',      senderName);
  PROPS.setProperty('COOLDOWN_SECONDS', String(Math.round(cooldown * 60)));
  PROPS.setProperty('RUN_FREQUENCY',    String(frequency));

  triggers.forEach(function(t, i) {
    var n = i + 1;
    var m = t.match || {};
    PROPS.setProperty('TRIGGER_' + n + '_NAME',          t.label);
    PROPS.setProperty('TRIGGER_' + n + '_SUBJECT',       t.subject);
    PROPS.setProperty('TRIGGER_' + n + '_BODY',          convertBodyToHtml_(t.body));
    PROPS.setProperty('TRIGGER_' + n + '_MATCH_SENDER',  (m.sender || '').toString().trim());
    PROPS.setProperty('TRIGGER_' + n + '_MATCH_SUBJECT', (m.subjectContains || '').toString().trim());
    PROPS.setProperty('TRIGGER_' + n + '_MATCH_BODY',    (m.bodyKeyword || '').toString().trim());
    PROPS.setProperty('TRIGGER_' + n + '_MATCH_SMART',   m.smart ? '1' : '');
  });
  PROPS.setProperty('TRIGGER_COUNT', String(triggers.length));

  deleteTriggers_();
  ScriptApp.newTrigger('autoResponder').timeBased().everyMinutes(frequency).create();

  var ss = SpreadsheetApp.getActiveSpreadsheet();
  buildSetupTab_(ss, templateType, staffEmail, senderName, cooldown, frequency, triggers);
  ensureLeadSheet_(ss, config.logLabel);
  buildInstructionsSheet_(ss, templateType);

  return {
    success:      true,
    message:      'Auto Responder activated — ' + triggers.length + ' response(s), checking every ' + frequency + ' min.',
    triggerCount: triggers.length,
    sheetUrl:     ss.getUrl(),
    nextStep:     'Nothing else to set up — Speed to Lead is already watching your inbox for matching emails.'
  };
}

// Web app entry — wraps applyConfig_ in a JSON response.
function doPost(e) {
  try {
    return jsonResponse_(applyConfig_(JSON.parse(e.postData.contents)));
  } catch (err) {
    return jsonResponse_({ success: false, error: err.toString() });
  }
}

function doGet() {
  return HtmlService.createHtmlOutput(
    '<h2>Beacon Auto Responder</h2>' +
    '<p>This Web App is active. Submit your configuration via POST from the Beacon website form.</p>'
  );
}

// =============================================================
// SETUP-CODE ACTIVATION (template-copy delivery model)
// The website gives the client a Setup Code (base64 JSON of their
// answers). They paste it here, in their OWN copy of the sheet, and
// authorize once — the responder then runs in THEIR Google account.
// =============================================================
function activateFromSetupCode() {
  var ui = SpreadsheetApp.getUi();
  var resp = ui.prompt(
    'Activate Speed to Lead',
    'Paste the Setup Code from the Beacon website, then click OK:',
    ui.ButtonSet.OK_CANCEL
  );
  if (resp.getSelectedButton() !== ui.Button.OK) return;

  var code = resp.getResponseText().trim();
  if (!code) { ui.alert('No code entered', 'Paste your Setup Code and try again.', ui.ButtonSet.OK); return; }

  var params;
  try {
    params = JSON.parse(Utilities.newBlob(Utilities.base64Decode(code)).getDataAsString());
  } catch (err) {
    ui.alert('Code not recognized', 'That Setup Code could not be read. Copy it again from the website, or contact hello@beaconsolutions.io.', ui.ButtonSet.OK);
    return;
  }

  var result = applyConfig_(params);
  if (!result.success) {
    ui.alert('Couldn’t activate', result.error, ui.ButtonSet.OK);
    return;
  }
  ui.alert('You’re live', result.message + '\n\nNext: ' + result.nextStep, ui.ButtonSet.OK);
}


// =============================================================
// MANUAL UTILITIES
// =============================================================
function checkAllTriggers() {
  var ui    = SpreadsheetApp.getUi();
  var count = parseInt(PROPS.getProperty('TRIGGER_COUNT') || '0');
  if (count === 0) { ui.alert('Not Activated', 'Activate the responder first.', ui.ButtonSet.OK); return; }
  var lines = [];
  for (var t = 1; t <= count; t++) {
    var name  = PROPS.getProperty('TRIGGER_' + t + '_NAME');
    var match = matchFromProps_(t);
    var ok    = match.smart || buildSearchQuery_(match).length > 1;
    lines.push((ok ? '✓ ' : '✗ ') + '"' + name + '" — ' + matchDescription_(match));
  }
  var allOk = lines.every(function(l) { return l[0] === '✓'; });
  ui.alert(allOk ? 'All Triggers Configured' : 'Unconfigured Triggers Found', lines.join('\n'), ui.ButtonSet.OK);
}

function sendTestEmail() {
  var ui    = SpreadsheetApp.getUi();
  var count = parseInt(PROPS.getProperty('TRIGGER_COUNT') || '0');
  if (count === 0) { ui.alert('Not Activated', 'Activate first.', ui.ButtonSet.OK); return; }
  var staffEmail = PROPS.getProperty('STAFF_EMAIL');
  var senderName = PROPS.getProperty('SENDER_NAME');
  GmailApp.sendEmail(staffEmail, '[TEST] ' + PROPS.getProperty('TRIGGER_1_SUBJECT'), '', {
    htmlBody: PROPS.getProperty('TRIGGER_1_BODY').replace(/\{\{FIRST_NAME\}\}/g, 'Test User'),
    name: senderName, replyTo: staffEmail
  });
  ui.alert('Test Sent', 'Preview email sent to ' + staffEmail + '.', ui.ButtonSet.OK);
}

function deactivateResponder() {
  var ui = SpreadsheetApp.getUi();
  if (ui.alert('Deactivate?', 'Stop the auto responder?', ui.ButtonSet.YES_NO) === ui.Button.YES) {
    deleteTriggers_();
    ui.alert('Stopped', 'Auto Responder has been deactivated.', ui.ButtonSet.OK);
  }
}


// =============================================================
// SHEET BUILDERS
// =============================================================
function buildSetupTab_(ss, templateType, staffEmail, senderName, cooldownMin, frequencyMin, liveTriggers) {
  var existing = ss.getSheetByName('Setup');
  if (existing) ss.deleteSheet(existing);
  var s = ss.insertSheet('Setup', 0);
  s.setColumnWidth(1, 220); s.setColumnWidth(2, 420);
  s.setColumnWidth(3, 16);  s.setColumnWidth(4, 290);

  var config  = TEMPLATE_CONFIGS[templateType] || TEMPLATE_CONFIGS['contact-form'];
  var YELLOW  = '#fffde7';
  var G       = '#1b5e20', GM = '#c8e6c9', BM = '#bbdefb', BL = '#e3f2fd';

  s.getRange('A1:D1').merge()
    .setValue('AUTO RESPONDER — Setup')
    .setFontSize(13).setFontWeight('bold').setHorizontalAlignment('center')
    .setBackground(G).setFontColor('#ffffff');

  s.getRange('A2:D2').merge()
    .setValue('Auto-filled from your Setup Code. Subject & Body are yours to fine-tune — everything else updates only when you paste a new code.')
    .setFontStyle('italic').setFontSize(10).setFontColor('#555555').setBackground('#f5f5f5');

  s.getRange(SETUP_ROWS.templateType, 1).setValue('Template Type').setFontWeight('bold');
  s.getRange(SETUP_ROWS.templateType, 2).setValue(config.title).setBackground('#e8f5e9').setFontWeight('bold');
  s.getRange(SETUP_ROWS.templateType, 4).setValue('✓ Set by Beacon — do not change')
    .setFontColor('#888888').setFontStyle('italic').setFontSize(9);

  s.getRange('A4:D4').merge().setValue('GENERAL SETTINGS').setFontWeight('bold').setBackground(GM);

  [
    [SETUP_ROWS.staffEmail, 'Reply-To & Alert Email',  staffEmail || config.staffEmailDefault || 'hello@your-company.com', '★ REPLACE — your real email. Replies and alerts go here.'],
    [SETUP_ROWS.senderName, 'Sender Display Name',     senderName || config.senderNameDefault || 'Your Company Name',      '★ REPLACE — name shown in recipient\'s inbox'],
    [SETUP_ROWS.cooldown,   'Cooldown (minutes)',       cooldownMin  || 15, '✓ Min time before re-responding to the same address'],
    [SETUP_ROWS.frequency,  'Run Frequency (minutes)',  frequencyMin || 1,  '✓ How often to check for new emails — valid: 1, 5, 10, 15, 30'],
  ].forEach(function(f) {
    s.getRange(f[0], 1).setValue(f[1]).setFontWeight('bold');
    s.getRange(f[0], 2).setValue(f[2]).setBackground(YELLOW);
    s.getRange(f[0], 4).setValue(f[3]).setFontColor('#888888').setFontStyle('italic').setFontSize(9);
  });

  // Prefer the user's live copy (web app path); fall back to samples (manual path).
  var sampleTriggers = (liveTriggers && liveTriggers.length) ? liveTriggers : (config.sampleTriggers || []);

  SETUP_ROWS.triggers.forEach(function(rows, idx) {
    var num     = idx + 1;
    var optional = num > 1 ? '  (optional)' : '';
    var def      = sampleTriggers[idx] || null;

    s.getRange(rows.label - 1, 1, 1, 4).merge()
      .setValue('TRIGGER ' + num + optional)
      .setFontWeight('bold').setBackground(num === 1 ? BM : BL);

    s.getRange(rows.label, 1).setValue('Response Name');
    s.getRange(rows.label, 2)
      .setValue(def ? def.label.replace(/\{\{SENDER_NAME\}\}/g, senderName || 'Your Company Name') : '')
      .setBackground(YELLOW);
    s.getRange(rows.label, 4)
      .setValue(def ? '✓ Set by your Setup Code — a label for your reference, shown in alerts and the Lead Log'
                     : '◆ SAMPLE — a short name for this response, shown in alerts and the Lead Log')
      .setFontColor('#888888').setFontStyle('italic').setFontSize(9);

    s.getRange(rows.subject, 1).setValue('Response Subject Line');
    s.getRange(rows.subject, 2)
      .setValue(def ? def.subject.replace(/\{\{SENDER_NAME\}\}/g, senderName || 'Your Company Name') : '')
      .setBackground(YELLOW);
    s.getRange(rows.subject, 4)
      .setValue('Edit anytime — this is the subject line your lead sees on the reply')
      .setFontColor('#888888').setFontStyle('italic').setFontSize(9);

    s.getRange(rows.variables, 1).setValue('Matched by').setFontWeight('bold').setFontColor(G);
    s.getRange(rows.variables, 2).setValue(matchDescription_(def && def.match))
      .setBackground('#f5f5f5').setFontColor('#333333').setFontSize(10)
      .setVerticalAlignment('middle').setWrap(true);
    s.getRange(rows.variables, 4)
      .setValue('✓ Set by your Setup Code — change it by re-running the website wizard')
      .setFontColor('#888888').setFontStyle('italic').setFontSize(9);
    s.setRowHeight(rows.variables, 30);

    s.getRange(rows.body, 1).setValue('Response Body');
    s.getRange(rows.body, 2)
      .setValue(def ? def.body.replace(/\{\{SENDER_NAME\}\}/g, senderName || 'Your Company Name') : '')
      .setBackground(YELLOW).setVerticalAlignment('top').setWrap(true);
    s.getRange(rows.body, 4)
      .setValue('Edit anytime — {{FIRST_NAME}} inserts the recipient\'s first name, ' +
                '[Text](https://...) makes a link, [Text](tel:+15551234567) makes a phone link')
      .setFontColor('#888888').setFontStyle('italic').setFontSize(9);
    s.setRowHeight(rows.body, 140);
  });

  s.setFrozenRows(2);
}

function ensureLeadSheet_(ss, logLabel) {
  var existing = ss.getSheetByName('Lead Log');
  if (existing) return;
  var label = logLabel || 'Contact';
  var s = ss.insertSheet('Lead Log');
  s.appendRow(['Timestamp', 'Response', label + ' Email', label + ' Name', 'Original Subject']);
  s.getRange('1:1').setFontWeight('bold').setBackground('#f0f0f0');
  s.setFrozenRows(1);
  [170, 180, 240, 180, 280].forEach(function(w, i) { s.setColumnWidth(i + 1, w); });
}

function buildInstructionsSheet_(ss, templateType) {
  var config = TEMPLATE_CONFIGS[templateType] || TEMPLATE_CONFIGS['contact-form'];
  var sheet  = ss.getSheetByName('Setup Instructions');
  if (!sheet) { sheet = ss.insertSheet('Setup Instructions'); }
  else        { sheet.clearContents(); sheet.clearFormats(); }
  sheet.setColumnWidth(1, 560);

  var G = '#1b5e20';
  var rows = [
    { text: 'AUTO RESPONDER — Setup Instructions', bold: true, size: 13, bg: G, color: '#ffffff' },
    { text: '' },
    { text: 'Template: ' + config.title, bold: true },
    { text: '' },
    { text: 'Step 1  —  Fill in the Setup tab', bold: true },
    { text: '         Replace every ★ REPLACE value. Sample values (◆) show the correct format.' },
    { text: '         Matching criteria (who/what triggers each response) come from the website wizard —' },
    { text: '         see the "Matched by" row for each trigger. No Gmail label or filter to build.' },
    { text: '' },
    { text: 'Step 2  —  Activate', bold: true },
    { text: '         Click Auto Responder → Activate / Update Settings.' },
    { text: '         Fix any warnings shown before going live.' },
    { text: '' },
    { text: 'Step 3  —  Send a Test Email', bold: true },
    { text: '         Click Auto Responder → Send Test Email (Trigger 1).' },
    { text: '         Check formatting, links, and sender name in your inbox.' },
    { text: '' },
    { text: 'Step 4  —  Check Trigger Setup anytime', bold: true },
    { text: '         Auto Responder → Check Trigger Setup confirms every trigger has matching criteria.' },
    { text: '         If one is missing, an alert email fires automatically.' },
    { text: '' },
    { text: 'Need help? Contact Beacon Solutions — hello@beaconsolutions.io', bold: true },
  ];

  rows.forEach(function(row, idx) {
    var cell = sheet.getRange(idx + 1, 1);
    cell.setValue(row.text || '');
    if (row.bold)  cell.setFontWeight('bold');
    if (row.size)  cell.setFontSize(row.size);
    if (row.bg)    cell.setBackground(row.bg);
    if (row.color) cell.setFontColor(row.color);
    if (!row.text) sheet.setRowHeight(idx + 1, 10);
  });

  sheet.setFrozenRows(1);
}


// =============================================================
// HELPERS
// =============================================================
function convertBodyToHtml_(text) {
  var links = [];
  var html = text
    .replace(/\[([^\]]+)\]\((https?:\/\/[^\)\s]+)\)/g, function(_, t, u) {
      links.push('<a href="' + u + '">' + t + '</a>'); return '%%L' + (links.length - 1) + '%%';
    })
    .replace(/\[([^\]]+)\]\((tel:[^\)\s]+)\)/g, function(_, t, tel) {
      links.push('<a href="' + tel + '">' + t + '</a>'); return '%%L' + (links.length - 1) + '%%';
    })
    .replace(/(https?:\/\/[^\s<"]+)/g, function(url) {
      links.push('<a href="' + url + '">' + url + '</a>'); return '%%L' + (links.length - 1) + '%%';
    })
    .replace(/\n/g, '<br>');
  links.forEach(function(link, idx) { html = html.split('%%L' + idx + '%%').join(link); });
  return html;
}

// Human-readable summary of the live Gmail search criteria this trigger
// runs on (see buildSearchQuery_ for the literal query built from the same
// fields) — display-only, so a client can see what's actually catching mail
// without re-opening the website wizard.
function matchDescription_(match) {
  var fallback = 'Not set — activate via the Beacon website wizard to set matching criteria.';
  if (!match) return fallback;
  if (match.smart) return 'Smart Match (beta) — Beacon will follow up separately on enabling this.';
  var parts = [];
  if (match.sender)          parts.push('Sender contains "' + match.sender + '"');
  if (match.subjectContains) parts.push('Subject contains "' + match.subjectContains + '"');
  if (match.bodyKeyword)     parts.push('Body has the words "' + match.bodyKeyword + '"');
  return parts.length ? parts.join('  +  ') : fallback;
}

// Reads a trigger's match criteria back out of Script Properties into the
// same shape the website wizard sends ({ sender, subjectContains,
// bodyKeyword, smart }), so matchDescription_ and buildSearchQuery_ can
// share one source of truth regardless of where the trigger was set up.
function matchFromProps_(t) {
  return {
    sender:          PROPS.getProperty('TRIGGER_' + t + '_MATCH_SENDER')  || '',
    subjectContains: PROPS.getProperty('TRIGGER_' + t + '_MATCH_SUBJECT') || '',
    bodyKeyword:     PROPS.getProperty('TRIGGER_' + t + '_MATCH_BODY')    || '',
    smart:           PROPS.getProperty('TRIGGER_' + t + '_MATCH_SMART') === '1'
  };
}

// Builds a GmailApp.search() query from match criteria — replaces the old
// label-based fetch. Always includes is:unread, since read/unread is the
// "already processed" marker a label used to provide. If the query ends up
// as just is:unread (no real criteria), the caller treats it as
// unconfigured rather than searching the whole inbox.
function buildSearchQuery_(match) {
  var parts = ['is:unread'];
  if (match.sender)          parts.push('from:(' + sanitizeSearchTerm_(match.sender) + ')');
  if (match.subjectContains) parts.push('subject:(' + sanitizeSearchTerm_(match.subjectContains) + ')');
  if (match.bodyKeyword)     parts.push('"' + sanitizeSearchTerm_(match.bodyKeyword) + '"');
  return parts;
}

// Strips characters that would break out of the Gmail search syntax we
// wrap each criterion in (quotes, parens).
function sanitizeSearchTerm_(s) {
  return s.replace(/["()]/g, '').trim();
}

function snapFrequency_(min) {
  return VALID_FREQUENCIES.reduce(function(p, c) {
    return Math.abs(c - min) < Math.abs(p - min) ? c : p;
  });
}

function extractEmail_(str) {
  if (!str) return null;
  var m = str.match(/<([^>]+)>/);
  if (m) return m[1].trim();
  return str.includes('@') ? str.trim() : null;
}

function isValidEmail_(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

function sendUnconfiguredTriggerAlert_(triggerName, triggerNum, staffEmail) {
  var key  = 'match_alert_t' + triggerNum;
  var last = parseInt(PROPS.getProperty(key) || '0');
  if (Date.now() - last < 3600 * 1000) return;  // at most one alert per trigger per hour
  GmailApp.sendEmail(
    staffEmail,
    '[Auto Responder Alert] No Match Criteria Set: "' + triggerName + '"',
    '',
    { htmlBody:
        'Your Auto Responder has a trigger with no matching criteria set:<br><br>' +
        '<strong>"' + triggerName + '"</strong> (Trigger ' + triggerNum + ')<br><br>' +
        'Emails for this trigger are <strong>not being processed</strong>.<br><br>' +
        'Fix: re-run the Beacon website wizard and activate a fresh Setup Code with matching criteria set for this response.<br><br>' +
        'Need help? Contact Beacon Solutions — hello@beaconsolutions.io'
    }
  );
  PROPS.setProperty(key, String(Date.now()));
}

// Durable dedup record — one JSON blob of { triggerKey: lastSentMillis }.
// Read once and written once per run, and pruned so it can't grow forever.
function readSentLog_() {
  var raw = PROPS.getProperty('SENT_LOG');
  return raw ? JSON.parse(raw) : {};
}

function writeSentLog_(sentLog, cooldownMs) {
  var cutoff = Date.now() - cooldownMs;  // once cooldown has passed, dedup no longer applies
  Object.keys(sentLog).forEach(function(k) { if (sentLog[k] < cutoff) delete sentLog[k]; });
  PROPS.setProperty('SENT_LOG', JSON.stringify(sentLog));
}

// Daily quota heads-up. Throttled to once per calendar day.
// Returns true if it actually sent (so the caller can decrement its quota count).
// Copy approved 2026-06-19: reassure → growth signal → Beacon upgrade.
function sendQuotaAlert_(staffEmail, remaining) {
  var today = Utilities.formatDate(new Date(), Session.getScriptTimeZone(), 'yyyy-MM-dd');
  if (PROPS.getProperty('QUOTA_ALERT_DATE') === today) return false;
  PROPS.setProperty('QUOTA_ALERT_DATE', today);
  GmailApp.sendEmail(
    staffEmail,
    'Heads up — your auto-replies are near today’s sending limit',  // ◆ DRAFT subject
    '',
    { htmlBody:                                                          // ◆ DRAFT body
        'Your Auto Responder has nearly reached the daily email limit Google places on your ' +
        'account (you have about <strong>' + remaining + '</strong> left today).<br><br>' +
        'Once it’s reached, new inquiries won’t get an automatic reply until the limit resets ' +
        'tomorrow morning. Everything resumes on its own — nothing is lost.<br><br>' +
        'If you’re consistently hitting this, it usually means your inbound volume has outgrown ' +
        'what a single inbox can handle. That’s a good problem — and a solvable one.<br><br>' +
        'Beacon Solutions can move you to a higher-capacity setup so no lead ever waits. ' +
        'Reach us at hello@beaconsolutions.io.'
    }
  );
  return true;
}

function deleteTriggers_() {
  ScriptApp.getProjectTriggers().forEach(function(t) {
    if (t.getHandlerFunction() === 'autoResponder') ScriptApp.deleteTrigger(t);
  });
}

function jsonResponse_(obj) {
  return ContentService
    .createTextOutput(JSON.stringify(obj))
    .setMimeType(ContentService.MimeType.JSON);
}
