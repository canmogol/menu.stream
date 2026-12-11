// Changed paths from git status, minus the allowed ones (array of paths); returns [] when the tree is clean apart from them.
function dirtyFiles(allowed) {
  var ok = allowed || [];
  var out = JSON.parse(api.git({op: 'status'})).output.split('\n');
  return out.filter(function (l) { return l && l.indexOf('##') !== 0; })
    .map(function (l) { return l.slice(3).trim(); })
    .filter(function (p) { return ok.indexOf(p) < 0; });
}
