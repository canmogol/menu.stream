// git log --oneline for a rev range as an array of 'sha message' strings; [] when empty.
function gitLines(rev) {
  var r = JSON.parse(api.git({op: 'log', oneline: true, rev: rev}));
  if (r.exitCode !== 0) throw new Error('git log ' + rev + ': ' + r.output.slice(0, 300));
  return r.output.split('\n').filter(function (l) { return l.trim(); });
}
