// Runs build, test, lint and format checks and returns a short PASS/FAIL text. names: all, go, web, test, build, or one check such as go-test; testName: one Go test (with go-test only).
function check(names, testName) {
  var C = {
    'go-build': ['go', {op: 'build', folder: 'api'}],
    'go-vet': ['go', {op: 'vet', folder: 'api'}],
    'go-format': ['gofmt', {op: 'check-folder', folder: 'api'}],
    'go-test': ['go', {op: 'test', folder: 'api'}],
    'web-typecheck': ['npm', {op: 'run', script: 'typecheck', folder: 'web'}],
    'web-lint': ['npm', {op: 'run', script: 'lint', folder: 'web'}],
    'web-format': ['npm', {op: 'run', script: 'format:check', folder: 'web'}],
    'web-test': ['npm', {op: 'test', folder: 'web'}],
    'web-build': ['npm', {op: 'run', script: 'build', folder: 'web'}]
  };
  var all = Object.keys(C);
  var groups = {all: all, go: all.slice(0, 4), web: all.slice(4), test: ['go-test', 'web-test'], build: ['go-build', 'web-build']};
  var asked = Array.isArray(names) ? names : String(names || 'all').split(/[\s,]+/).filter(Boolean);
  var list = [];
  for (var i = 0; i < asked.length; i++) {
    var g = groups[asked[i]] || (C[asked[i]] ? [asked[i]] : null);
    if (!g) return 'ERROR: unknown check "' + asked[i] + '". Use one of: ' + Object.keys(groups).concat(all).join(', ');
    g.forEach(function (n) { if (list.indexOf(n) < 0) list.push(n); });
  }
  if (testName && (list.length !== 1 || list[0] !== 'go-test')) return 'ERROR: a test name works only with "go-test".';
  var count = {PASS: 0, FAIL: 0, ERROR: 0};
  var lines = list.map(function (n) {
    var status, detail = '';
    try {
      var req = Object.assign({timeoutMs: 300000}, C[n][1]);
      if (testName) req.run = testName;
      var r = JSON.parse(api.tool(C[n][0], req));
      var text = r.output.replace(/\u001b\[[0-9;]*m/g, '');
      var rows = text.split('\n').map(function (l) { return l.replace(/\s+$/, ''); })
        .filter(function (l) { return l && !/^> |^npm (error|ERR)|^ok\s|no test files/.test(l); });
      if (r.timedOut) { status = 'ERROR'; detail = 'timed out'; }
      else if (n === 'go-format' && rows.length) { status = 'FAIL'; detail = 'not formatted: ' + rows.join(', '); }
      else if (r.exitCode === 0) {
        status = 'PASS';
        if (/no tests to run/.test(text) && !/^ok(?!.*no tests to run)/m.test(text)) { status = 'ERROR'; detail = 'no test matches ' + testName; }
      } else {
        status = 'FAIL';
        detail = rows.slice(0, 40).join('\n').slice(0, 3000) + (rows.length > 40 ? '\n(' + (rows.length - 40) + ' more lines)' : '');
      }
    } catch (e) { status = 'ERROR'; detail = 'could not run: ' + e.message; }
    count[status]++;
    return status + ' ' + n + (detail ? '\n' + detail : '');
  });
  return 'SUMMARY: ' + count.PASS + ' passed, ' + count.FAIL + ' failed, ' + count.ERROR + ' could not run\n' + lines.join('\n');
}
