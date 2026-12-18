import { useEffect, useRef, useState } from 'react';
import { writeTeamDraft } from '../model/teamDraft';
import type { Team } from '../model/team';
import type { useTeamForm } from './teamForm';

/** Keeps the open team in this browser, and writes it again when the page is closed. */
export function useTeamDraft(form: ReturnType<typeof useTeamForm>) {
  const latest = useRef(form.values);
  const [problem, setProblem] = useState('');
  latest.current = form.values;

  const remember = (team: Team) => {
    void writeTeamDraft(team)
      .then(() => setProblem(''))
      .catch(() => setProblem('Could not keep this team in the browser. Save the JSON before closing the page.'));
  };

  useEffect(() => {
    const timer = window.setTimeout(() => remember(latest.current), 400);
    return () => window.clearTimeout(timer);
  }, [form.values]);

  useEffect(() => {
    const flush = () => remember(latest.current);
    window.addEventListener('pagehide', flush);
    document.addEventListener('visibilitychange', flush);
    return () => {
      window.removeEventListener('pagehide', flush);
      document.removeEventListener('visibilitychange', flush);
    };
  }, []);

  return problem;
}
