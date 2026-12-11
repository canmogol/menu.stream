// GET from the GitHub API for canmogol/menu.stream (path like '/pulls/12'); returns the parsed JSON, throws on a non-200.
function githubGet(path) {
  var r = JSON.parse(api.http({url: 'https://api.github.com/repos/canmogol/menu.stream' + path, headers: {'Accept': 'application/vnd.github+json'}}));
  if (r.status !== 200) throw new Error('GitHub ' + path + ': HTTP ' + r.status + ' ' + r.body.slice(0, 200));
  return JSON.parse(r.body);
}
