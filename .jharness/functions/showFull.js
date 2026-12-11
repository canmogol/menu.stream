// Full text of a file at a rev (git show rev:path); throws if missing or cut at 30,000 characters.
function showFull(rev, path) {
  var r = JSON.parse(api.git({op: 'show', rev: rev + ':' + path}));
  if (r.exitCode !== 0) throw new Error('git show ' + rev + ':' + path + ': ' + r.output.slice(0, 200));
  if (r.truncated) throw new Error('git show cut ' + rev + ':' + path + '; read it with api.readFile on a checkout');
  return r.output;
}
