// Commits paths with message only if the current branch is the given one and not master/main; returns {commit, status}.
function commitOnBranch(branch, paths, message) {
  const cur = fn.currentBranch();
  if (cur !== branch) throw new Error("on branch " + cur + ", expected " + branch);
  if (cur === "master" || cur === "main") throw new Error("refusing to commit on " + cur);
  fn.gitOut({op: "add", paths: paths});
  const out = fn.gitOut({op: "commit", message: message});
  return {commit: out.split("\n")[0], status: fn.gitOut({op: "status"})};
}
