// Returns the name of the checked-out git branch (string), or null if there is none.
function currentBranch() {
  const line = fn.gitOut({op: "branch"}).split("\n").find(l => l.startsWith("* "));
  return line ? line.slice(2).trim() : null;
}
