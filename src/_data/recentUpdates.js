const { execFileSync } = require("child_process");

function formatCommitDate(dateOnly) {
  const [y, m, d] = dateOnly.split("-").map(Number);
  if (!y || !m || !d) return "";
  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    timeZone: "UTC"
  }).format(new Date(Date.UTC(y, m - 1, d)));
}

module.exports = function () {
  const MAX_UPDATES = 5;

  try {
    const output = execFileSync(
      "git",
      ["log", "-n", "20", "--no-merges", "--pretty=format:%aI%x1f%s"],
      { encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] }
    ).trim();

    if (!output) return [];

    const seenMessages = new Set();
    const updates = [];

    for (const line of output.split("\n")) {
      const [isoDate, subject] = line.split("\x1f");
      if (!subject) continue;

      const cleanSubject = subject.trim();
      // Allow hiding housekeeping commits with [skip-updates]
      if (cleanSubject.includes("[skip-updates]")) continue;

      const dedupeKey = cleanSubject.toLowerCase();
      if (seenMessages.has(dedupeKey)) continue;
      seenMessages.add(dedupeKey);

      const dateOnly = isoDate.slice(0, 10);
      updates.push({
        date: formatCommitDate(dateOnly),
        isoDate: dateOnly,
        message: cleanSubject
      });

      if (updates.length >= MAX_UPDATES) break;
    }

    return updates;
  } catch {
    return [];
  }
};
