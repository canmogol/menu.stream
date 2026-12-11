// Open pull requests, optionally only those from one head branch; array of {n, title, base, head, sha, url}.
function openPullRequests(head) {
  var list = fn.githubGet('/pulls?state=open' + (head ? '&head=canmogol:' + head : ''));
  return list.map(function (p) { return {n: p.number, title: p.title, base: p.base.ref, head: p.head.ref, sha: p.head.sha.slice(0, 7), url: p.html_url}; });
}
