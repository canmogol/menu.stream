// One pull request as {n, title, state, merged, mergedAt, base, head, sha, url}.
function pullRequest(n) {
  var p = fn.githubGet('/pulls/' + n);
  return {n: p.number, title: p.title, state: p.state, merged: p.merged, mergedAt: p.merged_at, base: p.base.ref, head: p.head.ref, sha: p.head.sha.slice(0, 7), url: p.html_url};
}
