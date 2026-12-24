/* The guided tour of this homepage. The player is in tour.js. */
(function () {
  'use strict';
  const q = (s) => document.querySelector(s), all = (s) => [...document.querySelectorAll(s)], first = DOCS.slice(), FILE = q('#fname').value;
  const card = (t) => () => all('.card').find((c) => { const h = c.querySelector('h3'); return h && h.textContent === t; }), btn = (t) => () => all('.actions .btn').find((b) => b.textContent.includes(t)), field = (id) => () => q('#' + id).closest('.field');
  const show = (t) => () => { closeUpload(); if (tab !== t) { tab = t; render(); } };
  /* Let the visitor read the short message, then take it away so it does not cover the next part. */
  const read = async (T) => { await T.wait(1400); all('.toast').forEach((t) => t.remove()); };
  window.TOUR = Tour({
    id: 'department-homepage', button: '#tour', color: '#7A5A35', font: '"Segoe UI",system-ui,sans-serif', scroller: '.box', skip: () => false,
    title: 'A normal day on the department page', text: 'The tour works like a team member. It finds a file, uploads a report, asks for a folder and answers the requests that wait.',
    endTitle: 'Everything from one page', endText: 'Files, reports, requests and approvals are done on the homepage, without searching in many places.',
    stages: [{ name: 'Find', done: 'Folders, files and dates in one view.' }, { name: 'Upload', done: 'The report gets its name and its folder by itself.' }, { name: 'Request', done: 'New folders and reports, asked for with one button.' }, { name: 'Approvals', done: 'The waiting requests, and who is on time.' }],
    reset: async () => { closeUpload(); all('.toast').forEach((t) => t.remove()); DOCS.splice(0, DOCS.length, ...first); q('#fname').value = FILE; tab = 'Overview'; ftype = 'All'; render(); scrollTo(0, 0); },
    steps: [
      { stage: 0, before: show('Overview'), at: card('Main folders'), title: 'The folders of the team', text: 'The folders come from the library of the department, with the number of files and the last change.', why: 'Nobody has to know where the library is.' },
      { stage: 0, at: card('Recent documents'), title: 'Continue your work', text: 'The newest files are first. Choose a type to see only those files.', act: async (T) => { await T.click(() => all('.chip').find((c) => c.textContent === 'Excel')); await T.wait(700); } },
      { stage: 0, at: card('Upcoming reports'), title: 'What is due?', text: 'Each report has its date and how many days are left.', why: 'The page reminds the team, so no report is forgotten.' },
      { stage: 1, at: btn('Upload report'), tap: true, title: 'Upload a report', text: 'The upload button is always in the same place.' },
      { stage: 1, at: '#drop', title: 'Any file name works', text: 'People name files in many ways. Here the file is called "budget variance dec 2026 final".', act: async (T) => { await T.type('#fname', 'budget variance dec 2026 final.xlsx'); await T.wait(300); } },
      { stage: 1, at: field('rep'), title: 'The page knows the report', text: 'It reads the name and finds the right report and month. You can still change them.' },
      { stage: 1, at: field('std'), title: 'One standard name', text: 'The file gets the standard name, and the right folder is chosen below.', why: 'Everybody can find the file later.' },
      { stage: 1, at: '#up .btn.primary', tap: true, title: 'Save it', text: 'Press Upload to save the report.', after: read },
      { stage: 1, before: show('Overview'), at: '#docs', title: 'It is in the list', text: 'The new report is first, with its standard name and its folder.' },
      { stage: 2, at: btn('Request a folder'), title: 'Need a new folder?', text: 'Ask for it here. The request goes to the owner of the page.', why: 'The structure stays clean, because somebody checks each new folder.', act: async (T) => { await T.click(btn('Request a folder')); await read(T); } },
      { stage: 3, at: btn('Approvals'), tap: true, title: 'See what waits for you', text: 'The number shows how many requests wait for an answer.' },
      { stage: 3, at: '#view .card', title: 'Approve or return', text: 'Each line has the request, its type and the person who asks. One click answers it.', act: async (T) => { await T.click('#view tbody .btn.primary'); await read(T); } },
      { stage: 3, before: show('Executive Compliance'), at: '#view', title: 'Who is on time?', text: 'The last tab counts the reports that are on time, late or missing.', why: 'Managers see it here and do not have to ask each team.' }]
  });
})();
