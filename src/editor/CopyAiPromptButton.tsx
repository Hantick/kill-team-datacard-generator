import { Button, Tooltip } from '@mantine/core';
import sampleTeamUrl from '../../sample-team.json?url';

const PURPOSE = 'Copies a prompt you can give an AI to generate a team JSON file for this generator.';

/** Builds a short prompt, then attaches the sample file the chatbot should fill in. */
export async function buildAiPrompt(): Promise<string> {
  const sample = await (await fetch(sampleTeamUrl)).text();
  return [
    'Please make a Kill Team file that I can load in Kill Team Datacard Print Generator.',
    '',
    '1. If I have not named a Kill Team, ask me which one.',
    '2. Open that team\'s official rules PDF from https://assets.warhammer-community.com.',
    '   If you cannot open the PDF, ask me to upload it or paste the rules.',
    '3. Use only those rules. Do not add names, numbers, or rules from memory.',
    '4. Fill in the sample below. Ashen Warden is only an example, so replace all of it.',
    '5. Follow the notes at the top of the sample.',
    '6. Reply with only the JSON. I will save it as a .json file and load it in the generator.',
    '',
    'Sample:',
    sample,
  ].join('\n');
}

export function CopyAiPromptButton() {
  async function copy() {
    try {
      await navigator.clipboard.writeText(await buildAiPrompt());
      alert('The AI prompt was copied to the clipboard.');
    } catch {
      alert('The AI prompt could not be copied to the clipboard.');
    }
  }

  return (
    <Tooltip label={PURPOSE} multiline w={280} withArrow events={{ hover: true, focus: true, touch: true }}>
      <Button variant="default" leftSection={<RobotIcon />} onClick={copy}>Copy AI Prompt</Button>
    </Tooltip>
  );
}

/** "robot" from Tabler Icons (MIT). */
function RobotIcon() {
  return (
    <svg
      width={16} height={16} viewBox="0 0 24 24" fill="none" stroke="currentColor"
      strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" aria-hidden
    >
      <path d="M6 6a2 2 0 0 1 2 -2h8a2 2 0 0 1 2 2v4a2 2 0 0 1 -2 2h-8a2 2 0 0 1 -2 -2z" />
      <path d="M12 2v2" />
      <path d="M9 12v9" />
      <path d="M15 12v9" />
      <path d="M5 16l4 -2" />
      <path d="M19 16l-4 -2" />
      <path d="M9 18h6" />
      <path d="M10 8v.01" />
      <path d="M14 8v.01" />
    </svg>
  );
}
