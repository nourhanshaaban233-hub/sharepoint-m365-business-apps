/* The guided tour of the governance report. The player is in tour.js. */
(function () {
  'use strict';
  const $ = (q) => document.querySelector(q), tab = (name) => `.tab[onclick*="'${name}'"]`, card = (id) => () => document.getElementById(id).closest('.chart-card');
  const close = () => { if ($('#siteCard').open) $('#siteCard').close(); };
  const go = (name) => { close(); if (!$('#panel-' + name).classList.contains('active')) $(tab(name)).click(); };
  const dept = (d) => { if ($('#deptSel').value !== d) { $('#deptSel').value = d; applyAll(); } };
  const name = (text, folder) => { go('tagging'); dept('all'); $('#tryName').value = text; $('#tryFolder').value = folder || 'Monitoring'; $('#tryName').oninput(); };
  const worst = () => $('#tblSites tbody tr'), steps = '#trySteps', sample = (t) => () => [...document.querySelectorAll('#trySamples button')].find((b) => b.textContent.startsWith(t));

  window.TOUR = Tour({
    id: 'governance-report', button: '#tour', color: '#47726F', font: '"Segoe UI",system-ui,sans-serif',
    title: 'Which SharePoint sites need help first?', text: 'A company has 30 departments, and each one has its own set of sites. A Python script reads all of them, scores each site and tags each file. The tour follows one run.',
    endTitle: 'One run, every site', endText: 'The same script writes this page and an Excel workbook with 14 sheets. It only reads: nothing in SharePoint is changed.',
    stages: [
      { name: 'Overview', done: 'The state of 161 sites on one page.' },
      { name: 'Risk score', done: 'A score with its reasons, and what to do first.' },
      { name: 'Folder tags', done: 'Each department says which process a folder belongs to.' },
      { name: 'File tags', done: 'Each file gets a phase, a process and a type.' },
      { name: 'Follow up', done: 'One department at a time, on the page and in Excel.' }],
    reset: async () => { close(); resetFilters(); $('#fileSearch').value = ''; go('overview'); scrollTo(0, 0); },
    steps: [
      { stage: 0, before: () => { go('overview'); dept('all'); }, at: '#kpiGrid', title: 'All sites, one page', text: '161 sites, about 5,900 files and 2,600 folders, counted in one run.', why: 'Nobody can open 161 sites by hand every month.', how: 'Python asks Microsoft Graph for each site: its libraries, files, folders, columns and last change. Eight sites are read at the same time.' },
      { stage: 0, before: () => go('overview'), at: '#problems', title: 'What it could not read', text: 'The script had no permission for one site. It says so, instead of showing a wrong zero.', how: 'If SharePoint is busy, the script waits as long as it is told and asks again. Any other refusal is kept with its reason.' },
      { stage: 0, before: () => go('overview'), at: card('chart1'), title: 'Are the details filled in?', text: 'Each library has columns, such as report type, month and owner. This is how many are filled in.', why: 'A file without them is hard to find with search or filters.', how: 'For each file: filled columns divided by all columns. System, hidden and locked columns are not counted.' },
      { stage: 1, before: () => { go('overview'); dept('all'); }, at: tab('sites'), tap: true, title: 'Open the sites', text: 'Every site has its own row.' },
      { stage: 1, before: () => { go('sites'); dept('all'); }, at: worst, title: 'The worst site is on top', text: 'High points mean high risk. This site needs somebody today.', how: '70 or more is Critical, 40 is High, 20 is Medium. A site without files gets no score, because there is nothing to judge.' },
      { stage: 1, before: () => { go('sites'); dept('all'); }, at: () => worst().querySelector('.risk-btn'), tap: true, title: 'Why this score?', text: 'Select the score to see how it is made.' },
      { stage: 1, before: () => { if (!$('#siteCard').open) { go('sites'); dept('all'); worst().querySelector('.risk-btn').click(); } }, at: '#siteCard .sc-body', after: close, title: 'Three parts, 100 points', text: 'Missing details give up to 40 points, empty folders 30, and a long silence 30. The biggest part shows what to do first.', how: 'Activity goes in steps: 7, 30, 90 and 180 days. After 180 days a site gets all 30 points.' },
      { stage: 2, before: () => { go('sites'); dept('all'); }, at: tab('tagging'), tap: true, title: 'Now the files', text: 'The score says how tidy a site is. Tagging says what is inside it.' },
      { stage: 2, before: () => { go('tagging'); dept('all'); }, at: '#progressTable thead', title: 'First, people tag the folders', text: 'Each department gets one Excel sheet with its folders, and picks a process for each one. Here you see who is done.', why: 'Only the department knows what its folders are for. A script would guess.', how: 'The script lists two levels of folders for 30 departments, about 1,200 in all. When it runs again it keeps the answers and adds new folders.' },
      { stage: 3, before: () => name('Weekly_Stock-Control Report W12.xlsx'), at: steps, title: 'Then the script reads the names', text: 'The name is cleaned, then compared with a list of words. "Stock control report" belongs to Check.', how: 'The phases are Plan, Do, Check and Act. Exact phrases are tried first, then single words.' },
      { stage: 3, before: () => name('Weekly_Stock-Control Report W12.xlsx'), at: sample('Project closure'), tap: true, title: 'Two answers in one name', text: 'This name has "action plan" and "project closure", and also the word "plan".' },
      { stage: 3, before: () => name('Project closure action plan.docx'), at: steps, title: 'The longest phrase wins', text: '"Project closure" is Act, so "plan" is not even tried.', why: 'A long phrase says more than one word. Without this rule, every action plan would land in Plan.' },
      { stage: 3, before: () => name('Project closure action plan.docx'), at: sample('Sales Preformance'), tap: true, title: 'A spelling mistake', text: 'People type fast. "Preformance" is on no list.' },
      { stage: 3, before: () => name('Sales Preformance 7.xlsx'), at: steps, title: 'Close enough', text: 'It is 82% the same as "performance", so it goes to Check.', how: 'The script counts how many letters must change. 80% the same is the limit, and the report shows which files were found this way.' },
      { stage: 3, before: () => name('Book1.xlsx', 'Not tagged'), at: steps, title: 'When there is no answer', text: '"Book1" says nothing, so it stays "Not tagged". A person looks at it.', why: 'An honest gap is better than a wrong tag.' },
      { stage: 3, before: () => { go('tagging'); dept('all'); }, at: card('chart16'), title: 'All departments together', text: 'About 4,200 files in 30 departments. A department with much Plan and little Act makes plans, but may not improve much.', how: 'Pictures, mails, templates and files of other years are left out first, and counted.' },
      { stage: 4, before: () => { go('overview'); dept('all'); }, at: '#deptSel', act: (T) => T.choose('#deptSel', 'Marketing'), title: 'One department', text: 'Choose Marketing to get its own report.' },
      { stage: 4, before: () => { go('overview'); dept('Marketing'); }, at: '#kpiGrid', title: 'Ready for the meeting', text: 'All numbers, charts and tables now show Marketing only.' },
      { stage: 4, before: () => { go('tagging'); dept('Marketing'); }, at: () => $('#filesTable tbody tr'), title: 'Down to one file', text: 'For each file: the tag, the rule and the word that gave it. The Excel report has every file.', how: 'So a wrong tag is easy to correct: add or change a word in one list, and run again.' }]
  });
})();
