// Shows the code around one line of a file, with line numbers. path may be just the file name from a failure message.
function showLines(path, line) {
  var p = path;
  if (!JSON.parse(api.stat(p)).exists) {
    var tail = String(path).replace(/^\.\//, '');
    var hits = JSON.parse(api.listFiles({glob: tail.split('/').pop(), max: 5000})).files.filter(function (f) {
      return f.indexOf('node_modules/') < 0 && ('/' + f).slice(-tail.length - 1) === '/' + tail;
    });
    if (hits.length !== 1) return 'ERROR: ' + (hits.length ? 'several files match: ' + hits.join(', ') : 'no file ' + path);
    p = hits[0];
  }
  var n = Number(line) || 1, from = Math.max(1, n - 8);
  return p + '\n' + api.readFile(p, {fromLine: from, lines: 17}).split('\n').map(function (t, i) {
    return (from + i === n ? '> ' : '  ') + (from + i) + ': ' + t;
  }).join('\n');
}
