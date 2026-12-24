// Progress of one spec (such as "001"): {spec, status, done, total, openTasks, acsWithOpenTasks, acsWithoutTask, tasksWithoutAc, unknownAcs}.
function specStatus(spec) {
  var id = String(spec);
  if (/^\d+$/.test(id)) id = ('000' + id).slice(-3);
  var dirs = {};
  JSON.parse(api.listFiles({path: 'specs', max: 5000})).files.forEach(function (f) { dirs[f.split('/')[1]] = true; });
  var hits = Object.keys(dirs).filter(function (d) { return d === id || d.indexOf(id + '-') === 0; });
  if (hits.length !== 1) throw new Error((hits.length ? 'several specs match ' : 'no spec matches ') + spec + '; found: ' + Object.keys(dirs).join(', '));
  var base = 'specs/' + hits[0] + '/';
  var text = api.readFile(base + 'spec.md');
  var acs = [];
  text.split('\n').forEach(function (l) {
    var a = /^\|\s*(AC-\d+)\s*\|/.exec(l);
    if (a && acs.indexOf(a[1]) < 0) acs.push(a[1]);
  });
  var tasks = [];
  api.readFile(base + 'tasks.md').split('\n').forEach(function (l) {
    var t = /^\s*- \[([ xX])\] (T\d+)\s+(.*)$/.exec(l);
    if (!t) return;
    var refs = [];
    t[3].replace(/AC-(\d+)(?:\s+to\s+AC-(\d+))?/g, function (_, a, b) {
      for (var i = Number(a); i <= Number(b || a); i++) refs.push('AC-' + ('0' + i).slice(-Math.max(2, a.length)));
      return '';
    });
    tasks.push({id: t[2], done: t[1] !== ' ', text: t[3], acs: refs});
  });
  var used = {}, open = {};
  tasks.forEach(function (t) { t.acs.forEach(function (a) { used[a] = true; if (!t.done) open[a] = true; }); });
  var st = /^Status:\s*([^·\n]+)/m.exec(text);
  return {
    spec: hits[0],
    status: st ? st[1].trim() : null,
    done: tasks.filter(function (t) { return t.done; }).length,
    total: tasks.length,
    openTasks: tasks.filter(function (t) { return !t.done; }).map(function (t) { return t.id + ' ' + t.text; }),
    acsWithOpenTasks: acs.filter(function (a) { return open[a]; }),
    acsWithoutTask: acs.filter(function (a) { return !used[a]; }),
    tasksWithoutAc: tasks.filter(function (t) { return !t.acs.length; }).map(function (t) { return t.id; }),
    unknownAcs: Object.keys(used).filter(function (a) { return acs.indexOf(a) < 0; })
  };
}
