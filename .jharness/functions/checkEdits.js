// Counts each edit's oldText in its file (edits: [{path, oldText}] or [path, oldText, newText]); returns {ok, counts}, ok when every count is 1.
function checkEdits(edits) {
  var cache = {};
  var counts = edits.map(function (e) {
    var path = Array.isArray(e) ? e[0] : e.path;
    var oldText = Array.isArray(e) ? e[1] : e.oldText;
    if (!(path in cache)) cache[path] = api.readFile(path);
    return {path: path, count: cache[path].split(oldText).length - 1};
  });
  return {ok: counts.every(function (c) { return c.count === 1; }), counts: counts};
}
