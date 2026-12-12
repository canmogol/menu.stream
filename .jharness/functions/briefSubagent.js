// Spawns a subagent with the repo context, AGENTS-RULES.md and the saved functions prepended to task; opts: model, maxSteps, mode, background, role (a custom agent from api.customAgents(), using its own model and limits unless given); opts.agent sends the task to that idle agent with api.messageAgent instead of spawning. Returns {agent, status, steps, reply, error}.
function briefSubagent(task, opts) {
  var o = opts || {};
  if (o.agent) {
    var m = JSON.parse(api.messageAgent({agent: o.agent, message: 'Follow-up task (the rules from AGENTS-RULES.md still apply): ' + task}));
    return {agent: o.agent, status: m.status, steps: m.steps, reply: m.reply, error: m.error};
  }
  var fns = JSON.parse(api.functions()).functions.map(function (f) { return '- fn.' + f.name + ': ' + f.description; }).join('\n');
  var head = 'You work in the git repo menu.stream (GitHub: canmogol/menu.stream). Use only the api object, by writing js code blocks as your instructions describe.\n\n' +
    'Rules from the user (AGENTS-RULES.md), follow them:\n---\n' + api.readFile('AGENTS-RULES.md') + '\n---\n\n' +
    'Saved functions you can call in any block as fn.NAME(...); use them instead of rewriting the same code:\n' + fns + '\n\n' +
    'Reply format: each step is exactly one fenced code block, opened by ```js on its own line and closed by ```; no tags (such as <invoke>) or other wrappers around it, and no second block. Your final answer is plain text with no code block.\n\n' +
    'Notes: api.git show output is cut at 30,000 characters (fn.showFull throws instead); read large files with api.readFile. Files in .jharness/functions/ are refused to file calls: change a function with api.saveFunction, remove one with api.deleteFunction.\n\n';
  var req = {task: head + task};
  if (o.role) { req.agent = o.role; if (o.model) req.model = o.model; if (o.maxSteps) req.maxSteps = o.maxSteps; }
  else { req.model = o.model || 'sonnet'; req.maxSteps = o.maxSteps || 20; }
  if (o.mode) req.mode = o.mode;
  if (o.background) req.background = true;
  var r = JSON.parse(api.spawnAgent(req));
  return {agent: r.agent, status: r.status, steps: r.steps, reply: r.reply, error: r.error};
}
