// Install in the RSVP sheet via Extensions > Apps Script.
const spreadsheetId = 'YOUR_SPREADSHEET_ID';
const recipient = 'YOUR_COORDINATOR_EMAIL';
const organizerCc = 'YOUR_WEDDING_EMAIL';
const columns = ['Response ID', 'Received', 'Guest', 'Email', 'Sunset Salu-Salo', 'Wedding day', 'Dietary requirements', 'Coordinator email', 'Guest email', 'Revision', 'Website', 'Buddymoon interest', 'WhatsApp number'];

function ensureRsvpHeaders(sheet) {
  const eventHeader = sheet.getRange(1, 5);
  if (eventHeader.getDisplayValue() === 'Island Sundowner') eventHeader.setValue(columns[4]);
  for (const column of [12, 13]) {
    const header = sheet.getRange(1, column);
    if (header.getDisplayValue() === columns[column - 1]) continue;
    if (!sheet.getRange(1, column, sheet.getLastRow(), 1).isBlank()) {
      throw new Error('Check RSVP column ' + column);
    }
    header.setValue(columns[column - 1]).setFontWeight('bold');
    sheet.autoResizeColumn(column);
  }
}

function setup() {
  const book = SpreadsheetApp.openById(spreadsheetId);
  const sheet = book.getSheetByName('RSVPs') || book.insertSheet('RSVPs');
  if (!sheet.getLastRow()) {
    sheet.appendRow(columns);
    sheet.setFrozenRows(1);
    sheet.getRange(1, 1, 1, columns.length).setFontWeight('bold');
    sheet.autoResizeColumns(1, columns.length);
  } else {
    ensureRsvpHeaders(sheet);
  }
  const props = PropertiesService.getScriptProperties();
  if (!props.getProperty('RSVP_SECRET')) props.setProperty('RSVP_SECRET', Utilities.getUuid() + Utilities.getUuid());
  if (!ScriptApp.getProjectTriggers().some(t => t.getHandlerFunction() === 'retryPending')) {
    ScriptApp.newTrigger('retryPending').timeBased().everyHours(1).create();
  }
}

function editKey(id) {
  const secret = PropertiesService.getScriptProperties().getProperty('RSVP_SECRET');
  return Utilities.base64EncodeWebSafe(Utilities.computeHmacSha256Signature('edit:' + id, secret)).replace(/=+$/, '');
}

function deliver(sheet, rows) {
  const first = rows[0].values;
  const summary = rows.map(({values}) => [
    values[2],
    columns[4] + ' · Nov 28: ' + (values[4] === 'Yes' ? 'Attending' : 'Unable to attend'),
    'Wedding day · Nov 29: ' + (values[5] === 'Yes' ? 'Attending' : 'Unable to attend'),
    ...(values[11] ? ['Buddymoon interest · El Nido, Nov 30 to Dec 3 (nonbinding): ' + values[11]] : []),
    'Dietary requirements: ' + (values[6] || 'None specified')
  ].join('\n')).join('\n\n');
  const updated = first[9] && first[9] !== first[0];
  const subject = updated ? 'Cam & Jon · Updated RSVP' : 'Cam & Jon · Wedding RSVP';
  function send(index, column, address, body, options = {}) {
    if (!rows.some(row => row.values[index] === 'Pending')) return;
    try {
      MailApp.sendEmail(address, subject, body, options);
      sheet.getRangeList(rows.map(row => column + row.number)).setValue('Sent');
    } catch (error) {
      console.warn('RSVP mail pending for column ' + column);
    }
  }
  send(7, 'H', recipient, 'Contact: ' + first[3] + '\n\n' + summary, { cc: organizerCc });
  if (first[10]) {
    const link = first[10] + '/wedding#edit=' + editKey(first[0]);
    send(8, 'I', first[3], [
      'Thank you for replying to our wedding invitation!',
      summary,
      'To review or change your reply, open this private link and enter the wedding website password if prompted:',
      link,
      'Please keep this link private. It lets you edit everyone on your invitation.',
      'With love,\nCam & Jon'
    ].join('\n\n'));
  }
}

function json(value) {
  return ContentService.createTextOutput(JSON.stringify(value)).setMimeType(ContentService.MimeType.JSON);
}

function doGet() {
  // The deployed website checks the legacy camTest flag before forwarding guest data.
  const ready = recipient.includes('@') && organizerCc.includes('@') &&
    recipient === 'YOUR_COORDINATOR_EMAIL' && organizerCc === 'YOUR_WEDDING_EMAIL';
  return json({ camTest: ready, organizerCc: ready, householdRsvp: true, editableRsvp: true, buddymoonInterest: true, whatsapp: true });
}

function normalizeName(value) {
  return value.normalize('NFC').trim().replace(/\s+/g, ' ').toLowerCase();
}

function invitation(book, input) {
  const list = book.getSheetByName('Guest List');
  if (!list || list.getLastRow() < 2) throw new Error('Guest list unavailable');
  const rows = list.getRange(1, 1, list.getLastRow(), 3).getDisplayValues();
  const [first, last, group] = rows.shift();
  if (first !== 'First Name' || last !== 'Last Name' || group !== 'Invitation ID') {
    throw new Error('Check guest list headers');
  }
  const guests = rows.map(([given, family, code]) => ({
    name: [given.trim(), family.trim()].join(' '),
    complete: Boolean(given.trim() && family.trim()),
    code: code.trim()
  }));
  const matches = guests.filter(g => g.complete && normalizeName(g.name) === normalizeName(input));
  if (matches.length !== 1) return null;
  const code = matches[0].code;
  const party = code ? guests.filter(g => g.code === code) : matches;
  if (party.some(g => !g.complete)) return null;
  return party.map(g => g.name);
}

function doPost(event) {
  const data = JSON.parse(event.postData.contents);
  const secret = PropertiesService.getScriptProperties().getProperty('RSVP_SECRET');
  if (!secret || data.secret !== secret) return json({saved: false});
  const lock = LockService.getScriptLock();
  lock.waitLock(15000);
  try {
    const book = SpreadsheetApp.openById(spreadsheetId);
    const sheet = book.getSheetByName('RSVPs');
    ensureRsvpHeaders(sheet);
    const existing = sheet.getDataRange().getDisplayValues().slice(1)
      .map((values, i) => ({values, number: i + 2})).filter(row => row.values[0]);
    const names = data.key ? null : invitation(book, data.name);
    if (data.lookup) return json(names ? {names} : {matched: false});
    const byId = id => existing.filter(row => row.values[0] === id);
    const matched = data.key && existing.find(row => editKey(row.values[0]) === data.key);
    if (data.key && !matched) return json({matched: false});
    const rows = matched ? byId(matched.values[0]) : [];
    const revision = matched && (matched.values[9] || matched.values[0]);
    if (data.review && matched) {
      return json({revision, email: matched.values[3], answers: rows.map(({values}) => ({
        name: values[2], dinner: values[4], wedding: values[5], dietary: values[6], buddymoon: values[11] || '', whatsapp: values[12] || ''
      }))});
    }
    if (!data.site) return json({saved: false});
    const header = sheet.getRange('I1:K1');
    if (!header.getDisplayValues()[0].some(Boolean)) header.setValues([columns.slice(8, 11)]);
    if (header.getDisplayValues()[0].join('|') !== columns.slice(8, 11).join('|')) throw new Error('Check RSVP columns I–K');
    if (data.resend) {
      const previous = names && existing.find(({values}) =>
        normalizeName(values[2]) === normalizeName(data.name) &&
        values[3].toLowerCase() === data.email.toLowerCase());
      if (previous) {
        const group = byId(previous.values[0]);
        const cache = CacheService.getScriptCache();
        const cacheKey = 'resend:' + previous.values[0];
        if (!cache.get(cacheKey)) {
          cache.put(cacheKey, '1', 300);
          for (const row of group) {
            row.values[8] = 'Pending';
            row.values[10] = data.site;
            sheet.getRange(row.number, 9, 1, 3).setValues([['Pending', row.values[9] || row.values[0], data.site]]);
          }
          deliver(sheet, group);
        }
      }
      return json({requested: true});
    }
    if (existing.some(row => (row.values[9] || row.values[0]) === data.id)) return json({saved: true});
    if (matched && data.revision !== revision) return json({stale: true});
    const roster = matched ? rows.map(row => row.values[2]) : names;
    if (!roster || !Array.isArray(data.answers) || data.answers.length !== roster.length ||
        roster.some((name, i) => data.answers[i].name !== name)) return json({matched: false});
    if (data.answers.some(a => ![undefined, '', 'Interested', 'Maybe', 'No'].includes(a.buddymoon))) {
      return json({saved: false});
    }
    if (data.answers.some(a => a.whatsapp !== undefined && a.whatsapp !== '' &&
        (typeof a.whatsapp !== 'string' || !/^\+[1-9]\d{6,14}$/.test(a.whatsapp)))) {
      return json({saved: false});
    }
    if (!matched) {
      const invited = new Set(roster.map(normalizeName));
      if (existing.some(row => invited.has(normalizeName(row.values[2])))) return json({alreadyReceived: true});
    }
    const start = sheet.getLastRow() + 1;
    const received = new Date();
    const output = data.answers.map((answer, i) => {
      // Older forms omit new fields. An explicit empty string clears a previous answer.
      const interest = answer.buddymoon === undefined && matched ? rows[i].values[11] : answer.buddymoon;
      const whatsapp = answer.whatsapp === undefined && matched ? rows[i].values[12] : answer.whatsapp;
      const guest = [roster[i], matched ? matched.values[3] : data.email, answer.dinner, answer.wedding, answer.dietary];
      const safe = guest.map(value => /^[=+@\-]/.test(value) ? "'" + value : value);
      return {
        number: matched ? rows[i].number : start + i,
        values: [matched ? matched.values[0] : data.id, received, ...safe, 'Pending', 'Pending', data.id, data.site, interest || '', whatsapp || '']
      };
    });
    // Store international numbers as text so the leading + is retained.
    sheet.getRangeList(output.map(row => 'M' + row.number)).setNumberFormat('@');
    if (output.some((row, i) => row.number !== output[0].number + i)) {
      // A sorted sheet can separate partners. Keep the complete response together during the write.
      const range = sheet.getRange(2, 1, sheet.getLastRow() - 1, columns.length);
      const values = range.getValues();
      output.forEach(row => { values[row.number - 2] = row.values; });
      range.setValues(values.map(row => row.map(value =>
        typeof value === 'string' && value.startsWith('=') ? "'" + value : value)));
    } else {
      sheet.getRange(output[0].number, 1, output.length, columns.length).setValues(output.map(row => row.values));
    }
    SpreadsheetApp.flush();
    deliver(sheet, output);
    return json({saved: true});
  } finally {
    SpreadsheetApp.flush();
    lock.releaseLock();
  }
}

function retryPending() {
  const lock = LockService.getScriptLock();
  if (!lock.tryLock(5000)) return;
  try {
    const sheet = SpreadsheetApp.openById(spreadsheetId).getSheetByName('RSVPs');
    ensureRsvpHeaders(sheet);
    const pending = new Map();
    sheet.getDataRange().getDisplayValues().slice(1).forEach((values, i) => {
      if (values[7] !== 'Pending' && values[8] !== 'Pending') return;
      const id = values[0];
      if (!pending.has(id)) pending.set(id, []);
      pending.get(id).push({number: i + 2, values});
    });
    for (const rows of pending.values()) deliver(sheet, rows);
  } finally {
    SpreadsheetApp.flush();
    lock.releaseLock();
  }
}
