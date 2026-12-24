// Gives a local-model agent one exact call, such as runLocal("runner", 'fn.check("go")'), and for fn.check compares its reply with the real result; returns {status, steps, reply, verified, problems, real}.
function runLocal(agent, call) {
  var m = /^fn\.(\w+)\((.*)\);?$/.exec(String(call).trim());
  if (!m) throw new Error('call must look like fn.check("go")');
  var args;
  try { args = JSON.parse('[' + m[2] + ']'); } catch (e) { throw new Error('arguments must be JSON values, such as "go-test", "TestName"'); }
  if (typeof fn[m[1]] !== 'function') throw new Error('there is no fn.' + m[1]);
  var clean = 'fn.' + m[1] + '(' + args.map(function (a) { return JSON.stringify(a); }).join(', ') + ');';
  var F = '```';
  var task = 'Your reply must start with the line ' + F + 'js and end with the line ' + F + '. Reply with exactly this:\n\n' + F + 'js\n' + clean + '\n' + F +
    '\n\nAfter you get the result, write the final answer: ' +
    (m[1] === 'check' ? 'copy the SUMMARY line, then one bullet for each FAIL or ERROR.' : 'follow the format in your instructions.');
  var r = JSON.parse(api.spawnAgent({agent: agent, task: task}));
  try { api.stopAgent(r.agent); } catch (e) {}
  var out = {status: r.status, steps: r.steps, reply: r.reply, verified: null, problems: []};
  if (r.error) out.problems.push(r.error);
  if (r.status !== 'done') out.problems.push('agent ended with status ' + r.status);
  if (m[1] === 'check') {
    var real = fn.check.apply(null, args);
    var reply = String(r.reply || '');
    var first = real.split('\n')[0];
    if (reply.indexOf(first) < 0) out.problems.push('reply lacks the real first line: ' + first);
    real.split('\n').forEach(function (l) {
      var f = /^(?:FAIL|ERROR) ((?:go|web)-[a-z]+)$/.exec(l);
      if (f && reply.indexOf(f[1]) < 0) out.problems.push('reply does not mention ' + f[1]);
    });
    out.real = real;
    out.verified = out.problems.length === 0;
  }
  return out;
}
