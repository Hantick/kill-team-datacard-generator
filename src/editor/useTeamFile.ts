import { useState } from 'react';
import { withTeamName } from '../model/datacards';
import { download } from '../model/download';
import { TeamSchema, type Team } from '../model/team';
import { describeError, downloadTeam, readTeamFile } from '../model/teamFile';
import type { useTeamForm } from './teamForm';

/** Loads, saves and exports the form, and collects whatever went wrong. */
export function useTeamFile(form: ReturnType<typeof useTeamForm>) {
  const [problems, setProblems] = useState<string[]>([]);
  const [exporting, setExporting] = useState(false);

  async function load(file: File) {
    try {
      form.setValues(await readTeamFile(file));
      form.clearErrors();
      setProblems([]);
    } catch (error) {
      setProblems(describeError(error).map((problem) => `Could not load ${file.name}: ${problem}`));
    }
  }

  /** The finished team, or undefined after marking what is wrong with it. */
  function validate(): Team | undefined {
    const { data, error } = TeamSchema.safeParse(withTeamName(form.values));
    form.setErrors(Object.fromEntries((error?.issues ?? []).map((i) => [i.path.join('.'), i.message])));
    setProblems(error ? describeError(error) : []);
    return data;
  }

  function save() {
    const team = validate();
    if (team) downloadTeam(team);
  }

  async function exportPdf(blackAndWhite = false) {
    const team = validate();
    if (!team) return;
    setExporting(true);
    try {
      // Loaded on demand, because the PDF library is large and only needed here.
      const { createTeamPdf } = await import('../cards/teamPdf');
      const fileName = blackAndWhite ? `${team.teamName} Black & White.pdf` : `${team.teamName}.pdf`;
      download(await createTeamPdf(team, blackAndWhite), fileName);
    } catch (error) {
      setProblems(describeError(error).map((problem) => `Could not export the PDF: ${problem}`));
    } finally {
      setExporting(false);
    }
  }

  return { problems, exporting, load, save, exportPdf };
}
