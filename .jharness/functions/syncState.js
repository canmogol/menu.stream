// Fetches origin, returns {branch, header, ahead, behind, changed[]} from git status.
function syncState() {
  fn.gitOut({op: "fetch"});
  const lines = fn.gitOut({op: "status"}).split("\n").filter(l => l);
  const header = lines.find(l => l.startsWith("##")) || "";
  const a = /ahead (\d+)/.exec(header), b = /behind (\d+)/.exec(header);
  return {branch: fn.currentBranch(), header: header, ahead: a ? +a[1] : 0, behind: b ? +b[1] : 0,
          changed: lines.filter(l => !l.startsWith("##"))};
}
