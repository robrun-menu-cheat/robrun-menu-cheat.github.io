/* RobRun — inline SVG icon sprite (24x24 UI icons only, no dead art). */
(function (d) {
  'use strict';

  var I = {
    bolt:     '<path d="M13 2 4 13h7l-1 9 9-11h-7l1-9z"/>',
    shield:   '<path d="M12 21.6S19.5 18 19.5 12V5.3L12 2.4 4.5 5.3V12c0 6 7.5 9.6 7.5 9.6z"/>',
    gauge:    '<path d="M12 13.8 15.8 10M3.6 18.4a10 10 0 1 1 16.8 0"/>',
    star:     '<path d="M12 2.6l2.9 5.9 6.5.9-4.7 4.6 1.1 6.5L12 17.4l-5.8 3.1 1.1-6.5L2.6 9.4l6.5-.9L12 2.6z"/>',
    download: '<path d="M20.5 15.3v3.4a1.9 1.9 0 0 1-1.9 1.9H5.4a1.9 1.9 0 0 1-1.9-1.9v-3.4M7.7 10.3l4.3 4.3 4.3-4.3M12 14.6V3.4"/>',
    lock:     '<rect x="3.8" y="10.6" width="16.4" height="10" rx="2"/><path d="M8 10.6V7a4 4 0 0 1 8 0v3.6"/>',
    check:    '<path d="M21.5 11.1V12a9.5 9.5 0 1 1-5.6-8.7"/><path d="M21.5 4.6 12 14.1l-2.8-2.8"/>',
    plus:     '<path d="M12 5.2v13.6M5.2 12h13.6"/>',
    arrow:    '<path d="M4.8 12h13.4M12 5.3l6.7 6.7-6.7 6.7"/>',
    moon:     '<path d="M20.8 13a9 9 0 1 1-9.8-9.8A7 7 0 0 0 20.8 13z"/>',
    sun:      '<circle cx="12" cy="12" r="4.2"/><path d="M12 2.2v2M12 19.8v2M4.1 4.1l1.4 1.4M18.5 18.5l1.4 1.4M2.2 12h2M19.8 12h2M4.1 19.9l1.4-1.4M18.5 5.5l1.4-1.4"/>',
    menu:     '<path d="M3.4 6.4h17.2M3.4 12h17.2M3.4 17.6h17.2"/>',
    close:    '<path d="M6.2 6.2 17.8 17.8M17.8 6.2 6.2 17.8"/>',
    alert:    '<circle cx="12" cy="12" r="9.2"/><path d="M12 7.4v5.2M12 16.4h.01"/>',
    copy:     '<rect x="9" y="9" width="11" height="11" rx="2.2"/><path d="M5 15H4.2A2.2 2.2 0 0 1 2 12.8V4.2A2.2 2.2 0 0 1 4.2 2h8.6A2.2 2.2 0 0 1 15 4.2V5"/>',
    search:   '<circle cx="11" cy="11" r="7.2"/><path d="M21 21l-4.6-4.6"/>',
    clock:    '<circle cx="12" cy="12" r="9.2"/><path d="M12 6.6V12l3.6 1.8"/>',
    users:    '<circle cx="9" cy="9" r="3.6"/><path d="M3 20c0-3.3 2.7-6 6-6s6 2.7 6 6"/><path d="M15 11a3.6 3.6 0 0 0 0-7"/><path d="M16 20c0-2 .5-3.4 1.6-4.4"/>',
    /* Executor brand marks, kept monochrome (used on executor pages' hero). */
    'ex-xeno':     '<path d="M6.4 6.4 17.6 17.6M17.6 6.4 6.4 17.6"/>',
    'ex-solara':   '<circle cx="12" cy="12" r="3.8"/><path d="M12 2.6v2.6M12 18.8v2.6M2.6 12h2.6M18.8 12h2.6M5.2 5.2 7 7M17 17l1.8 1.8M18.8 5.2 17 7M7 17l-1.8 1.8"/>',
    'ex-wave':     '<path d="M3 13c1.6 0 2.4-3.2 4-3.2s2.4 3.2 4 3.2 2.4-3.2 4-3.2 2.4 3.2 4 3.2"/>',
    'ex-synapsez': '<path d="M12 2.8 19.2 7v10L12 21.2 4.8 17V7z"/><path d="M9.4 9.7h5.2l-5.2 4.6h5.2"/>',
    'ex-velocity': '<path d="M5 6.5 10.5 12 5 17.5M12 6.5 17.5 12 12 17.5"/>'
  };

  var svg = '<svg width="0" height="0" aria-hidden="true" focusable="false" style="position:absolute"><defs>';
  for (var k in I) if (Object.prototype.hasOwnProperty.call(I, k)) {
    svg += '<symbol id="i-' + k + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">' + I[k] + '</symbol>';
  }
  svg += '</defs></svg>';

  var sc = d.currentScript;
  if (sc) sc.insertAdjacentHTML('afterend', svg);
  else d.body.insertAdjacentHTML('afterbegin', svg);
})(document);
