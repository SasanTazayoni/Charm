import { findEnvProblems } from "@/lib/env";

export function register() {
  const problems = findEnvProblems();
  if (problems.length === 0) return;

  console.error(
    `[env] Environment problems found (see .env.example):\n${problems
      .map((problem) => `  - ${problem}`)
      .join("\n")}`,
  );
}
