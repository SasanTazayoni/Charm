export const REQUIRED_ENV_VARS = [
  "BLOB_READ_WRITE_TOKEN",
  "ADMIN_PASSWORD",
  "ADMIN_SECRET",
] as const;

export const MIN_ADMIN_SECRET_LENGTH = 32;

/** Returns human-readable problems with the environment; empty when everything is set. */
export function findEnvProblems(
  env: Record<string, string | undefined> = process.env,
): string[] {
  const problems: string[] = REQUIRED_ENV_VARS.filter((name) => !env[name]).map(
    (name) => `${name} is not set`,
  );
  if (!env.ADMIN_PASSWORD || !env.ADMIN_SECRET) {
    problems.push("Admin login is disabled until ADMIN_PASSWORD and ADMIN_SECRET are set");
  }

  const secret = env.ADMIN_SECRET;
  if (secret && secret.length < MIN_ADMIN_SECRET_LENGTH) {
    problems.push(
      `ADMIN_SECRET is shorter than ${MIN_ADMIN_SECRET_LENGTH} characters; generate a longer random value`,
    );
  }

  return problems;
}
