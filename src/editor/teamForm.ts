import { createFormContext } from '@mantine/form';
import type { Team } from '../model/team';

/** Fields read the form from context, so only their path has to be passed around. */
export const [TeamFormProvider, useTeamFormContext, useTeamForm] = createFormContext<Team>();
