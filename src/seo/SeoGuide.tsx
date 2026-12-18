import { Anchor, Container, Stack, Text, Title } from '@mantine/core';
import { GUIDE, KILL_TEAMS } from './copy';
import { useTeamFormContext } from '../editor/teamForm';

/** Print and search guide under the editor. Team names fill the kill team field. */
export function SeoGuide() {
  const form = useTeamFormContext();

  const pickTeam = (team: string) => {
    form.setFieldValue('teamName', team);
    document.getElementById('team-name')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <Container size="xl" className="seo-guide" component="section" py="lg">
      <Stack gap="md">
        <GuideBlock title={GUIDE.shopTitle} body={GUIDE.shopBody} />
        <GuideBlock title={GUIDE.makeTitle} body={GUIDE.makeBody} />
        <section>
          <Title order={2} className="seo-guide-title">{GUIDE.teamsTitle}</Title>
          <Text size="sm" mt={6}>{GUIDE.teamsBody}</Text>
          <ul className="seo-team-list">
            {KILL_TEAMS.map((team) => (
              <li key={team}>
                <Anchor component="button" type="button" size="sm" onClick={() => pickTeam(team)}>
                  {team}
                </Anchor>
              </li>
            ))}
          </ul>
        </section>
      </Stack>
    </Container>
  );
}

function GuideBlock({ title, body }: { title: string; body: string }) {
  return (
    <section>
      <Title order={2} className="seo-guide-title">{title}</Title>
      <Text size="sm" mt={6}>{body}</Text>
    </section>
  );
}
