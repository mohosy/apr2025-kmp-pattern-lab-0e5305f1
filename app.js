var textEl = document.getElementById('text');
var patternEl = document.getElementById('pattern');
var runBtn = document.getElementById('run');
var sampleBtn = document.getElementById('sample');
var clearBtn = document.getElementById('clear');
var lpsEl = document.getElementById('lps');
var matchesEl = document.getElementById('matches');
var traceEl = document.getElementById('trace');

runBtn.onclick = run;
sampleBtn.onclick = function () {
  textEl.value = 'ABABDABACDABABCABAB';
  patternEl.value = 'ABABCABAB';
  run();
};
clearBtn.onclick = function () {
  textEl.value = '';
  patternEl.value = '';
  lpsEl.innerHTML = '';
  matchesEl.innerHTML = '';
  traceEl.textContent = '';
};

run();

function run() {
  var text = textEl.value;
  var pattern = patternEl.value;

  if (!text || !pattern) {
    traceEl.textContent = 'Enter both text and pattern.';
    lpsEl.innerHTML = '';
    matchesEl.innerHTML = '';
    return;
  }

  var lps = buildLps(pattern);
  renderLps(pattern, lps);

  var result = searchKmp(text, pattern, lps);
  renderMatches(result.matches);
  traceEl.textContent = result.trace.join('\n');
}

function buildLps(pattern) {
  var lps = new Array(pattern.length).fill(0);
  var len = 0;
  var i = 1;

  while (i < pattern.length) {
    if (pattern[i] === pattern[len]) {
      len += 1;
      lps[i] = len;
      i += 1;
    } else if (len !== 0) {
      len = lps[len - 1];
    } else {
      lps[i] = 0;
      i += 1;
    }
  }

  return lps;
}

function searchKmp(text, pattern, lps) {
  var matches = [];
  var trace = [];
  var i = 0;
  var j = 0;
  var step = 0;

  while (i < text.length) {
    var t = text[i];
    var p = pattern[j];
    step += 1;

    if (step <= 250) {
      trace.push('step ' + step + ': compare text[' + i + ']="' + t + '" with pattern[' + j + ']="' + p + '"');
    }

    if (t === p) {
      i += 1;
      j += 1;
      if (j === pattern.length) {
        matches.push(i - j);
        if (step <= 250) trace.push('  match at index ' + (i - j));
        j = lps[j - 1];
      }
    } else if (j !== 0) {
      j = lps[j - 1];
      if (step <= 250) trace.push('  mismatch -> jump pattern index to ' + j);
    } else {
      i += 1;
    }
  }

  if (step > 250) {
    trace.push('...trace truncated after 250 compare-steps');
  }

  if (matches.length === 0) trace.push('No matches found.');
  return { matches: matches, trace: trace };
}

function renderLps(pattern, lps) {
  var html = '<table><thead><tr><th>Index</th>';
  for (var i = 0; i < pattern.length; i++) html += '<th>' + i + '</th>';
  html += '</tr></thead><tbody>';

  html += '<tr><th>Char</th>';
  for (var i = 0; i < pattern.length; i++) html += '<td>' + escapeHtml(pattern[i]) + '</td>';
  html += '</tr>';

  html += '<tr><th>LPS</th>';
  for (var i = 0; i < lps.length; i++) html += '<td>' + lps[i] + '</td>';
  html += '</tr>';

  html += '</tbody></table>';
  lpsEl.innerHTML = html;
}

function renderMatches(matches) {
  matchesEl.innerHTML = '';

  if (matches.length === 0) {
    var li = document.createElement('li');
    li.textContent = 'No match positions.';
    matchesEl.appendChild(li);
    return;
  }

  for (var i = 0; i < matches.length; i++) {
    var li = document.createElement('li');
    li.textContent = 'Pattern starts at text index ' + matches[i];
    matchesEl.appendChild(li);
  }
}

function escapeHtml(s) {
  return s
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}
