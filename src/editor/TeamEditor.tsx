import { Alert, Button, Checkbox, Container, Group, List, Stack, Tabs } from '@mantine/core';
import { useEffect, useState } from 'react';
import { blankDatacard, blankTeam, blankUnit } from '../model/blanks';
import { datacardSections } from '../model/datacards';
import { KILL_TEAMS } from '../model/killTeams';
import type { Team } from '../model/team';
import { readTeamDraft } from '../model/teamDraft';
import { CopyAiPromptButton } from './CopyAiPromptButton';
import { DatacardFields } from './DatacardFields';
import { EditorBanner } from './EditorBanner';
import { ArchetypesField, TeamNameField } from './fields';
import { FilePickerButton } from './FilePickerButton';
import { ListField } from './ListField';
import { OperativesField } from './OperativesField';
import { PrintModeProvider } from './printMode';
import { cardLabel } from './previewDatacard';
import { unitLabel } from './previewUnit';
import { SampleTeamLink } from './SampleTeamLink';
import { SeoGuide } from '../seo/SeoGuide';
import { TeamFormProvider, useTeamForm, useTeamFormContext } from './teamForm';
import { UnitFields } from './UnitFields';
import { useTeamDraft } from './useTeamDraft';
import { useTeamFile } from './useTeamFile';

export function TeamEditor() {
  const [initial, setInitial] = useState<Team>();

  useEffect(() => {
    let live = true;
    readTeamDraft()
      .then((draft) => { if (live) setInitial(draft ?? structuredClone(blankTeam)); })
      .catch(() => { if (live) setInitial(structuredClone(blankTeam)); });
    return () => { live = false; };
  }, []);

  if (!initial) return <EditorBanner />;
  return <ReadyEditor initialValues={initial} />;
}

function ReadyEditor({ initialValues }: { initialValues: Team }) {
  const form = useTeamForm({ initialValues });
  const { problems, exporting, load, save, exportPdf } = useTeamFile(form);
  const draftProblem = useTeamDraft(form);
  const [collapseKey, setCollapseKey] = useState(0);
  const [blackAndWhite, setBlackAndWhite] = useState(false);
  const shown = draftProblem ? [...problems, draftProblem] : problems;

  async function loadTeam(file: File) {
    await load(file);
    setCollapseKey((key) => key + 1);
  }

  return (
    <TeamFormProvider form={form}>
      <PrintModeProvider value={blackAndWhite}>
      <EditorBanner />
      <Container size="xl" py="xs">
        <Stack gap={6}>
          <Group justify="flex-end" wrap="wrap">
            <SampleTeamLink />
            <CopyAiPromptButton />
            <FilePickerButton label="Load JSON" accept="application/json" onPick={loadTeam} />
            <Button onClick={save}>Save JSON</Button>
            <Checkbox
              label="Black & White print"
              checked={blackAndWhite}
              onChange={(event) => setBlackAndWhite(event.currentTarget.checked)}
            />
            <Button color="orange" onClick={() => exportPdf(blackAndWhite)} loading={exporting}>Export PDF</Button>
          </Group>

          {shown.length > 0 && (
            <Alert color="red" title="Needs attention">
              <List size="sm">{shown.map((problem) => <List.Item key={problem}>{problem}</List.Item>)}</List>
            </Alert>
          )}

          <div id="team-name">
            <TeamNameField
              placeholder="Select a kill team or type your own"
              data={[...KILL_TEAMS]}
              maxDropdownHeight={280}
            />
          </div>
          <ArchetypesField />
          <OperativesField path="operatives" />
          <TeamTabs collapseKey={collapseKey} />
        </Stack>
      </Container>
      <SeoGuide />
      </PrintModeProvider>
    </TeamFormProvider>
  );
}

function TeamTabs({ collapseKey }: { collapseKey: number }) {
  const form = useTeamFormContext();
  const count = (items: unknown[] | undefined) => items?.length ?? 0;

  return (
    <Tabs defaultValue="units" mt="sm">
      <Tabs.List mb={6}>
        <Tabs.Tab value="units">Units ({count(form.values.units)})</Tabs.Tab>
        {datacardSections.map(({ key, title }) => (
          <Tabs.Tab key={key} value={key}>{title} ({count(form.values[key])})</Tabs.Tab>
        ))}
      </Tabs.List>

      <Tabs.Panel value="units">
        <ListField path="units" noun="Unit" blank={blankUnit} collapsible collapsedLabel={unitLabel} collapseKey={collapseKey} headerStyle="operative">
          {(unit) => <UnitFields path={unit} />}
        </ListField>
      </Tabs.Panel>

      {datacardSections.map(({ key, type, noun }) => (
        <Tabs.Panel key={key} value={key}>
          <ListField
            path={key}
            noun={noun}
            blank={blankDatacard(type)}
            collapsible
            collapsedLabel={cardLabel(noun)}
            collapseKey={collapseKey}
            headerStyle={key === 'equipment' ? 'equipment' : type === 'factionEquipment' || type === 'universalEquipment' ? 'equipment' : type}
          >
            {(card) => <DatacardFields path={card} />}
          </ListField>
        </Tabs.Panel>
      ))}
    </Tabs>
  );
}
