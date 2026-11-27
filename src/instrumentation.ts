import { findEnvProblems } from "@/lib/env";

export function register() {
  const problems = findEnvProblems();
  if (problems.length === 0) return;

  // Log rather than crash: admin auth already fails closed without these values,
  // and the public site should stay up.
  console.error(
    `[env] Environment problems found (see .env.example):\n${problems
      .map((problem) => `  - ${problem}`)
      .join("\n")}`,
  );
}
