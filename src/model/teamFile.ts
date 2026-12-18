import { ZodError } from 'zod';
import { download } from './download';
import { TeamSchema, type Team } from './team';

/** Throws if the file is not valid JSON or does not match the Team shape. */
export async function readTeamFile(file: File): Promise<Team> {
  return TeamSchema.parse(JSON.parse(await file.text()));
}

export function downloadTeam(team: Team): void {
  const json = JSON.stringify(team, null, 2);
  download(new Blob([json], { type: 'application/json' }), `${team.teamName}.json`);
}

/** One readable line per problem, e.g. "units › 0 › save: Too small". */
export function describeError(error: unknown): string[] {
  if (error instanceof ZodError) {
    return error.issues.map(({ path, message }) =>
      path.length ? `${path.join(' › ')}: ${message}` : message,
    );
  }
  return [error instanceof Error ? error.message : String(error)];
}
