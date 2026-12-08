// api.grep as an array of 'path:line: text' strings; opts: path, glob, ignoreCase, max.
function grepLines(pattern, opts) {
  const q = Object.assign({pattern: pattern}, opts || {});
  return JSON.parse(api.grep(q)).matches.map(m => m.path + ":" + m.line + ": " + m.text.trim());
}
