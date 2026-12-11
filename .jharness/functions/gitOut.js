// Runs api.git (an op object or op name), throws with the output on a non-zero exit, returns the output string.
function gitOut(op) {
  const r = JSON.parse(api.git(typeof op === "string" ? {op: op} : op));
  if (r.exitCode !== 0) throw new Error("git " + (typeof op === "string" ? op : op.op) + " failed (exit " + r.exitCode + "): " + r.output);
  return r.output;
}
