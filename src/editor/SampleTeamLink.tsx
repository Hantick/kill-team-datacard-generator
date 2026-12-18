import { Button, Tooltip } from '@mantine/core';
import sampleTeamUrl from '../../sample-team.json?url';

const PURPOSE = 'Download a sample team with instructions for an AI chatbot. Give it to the chatbot together with '
  + 'your team’s rules, and it replies with a team file that you can load here.';

export function SampleTeamLink() {
  return (
    <Tooltip label={PURPOSE} multiline w={280} withArrow events={{ hover: true, focus: true, touch: true }}>
      <Button
        component="a"
        href={sampleTeamUrl}
        download="sample-team.json"
        variant="default"
        leftSection={<FileDownloadIcon />}
      >
        Sample JSON
      </Button>
    </Tooltip>
  );
}

/** "file-download" from Tabler Icons (MIT). */
function FileDownloadIcon() {
  return (
    <svg
      width={14} height={14} viewBox="0 0 24 24" fill="none" stroke="currentColor"
      strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" aria-hidden
    >
      <path d="M14 3v4a1 1 0 0 0 1 1h4" />
      <path d="M17 21h-10a2 2 0 0 1 -2 -2v-14a2 2 0 0 1 2 -2h7l5 5v11a2 2 0 0 1 -2 2" />
      <path d="M12 17v-6" />
      <path d="M9.5 14.5l2.5 2.5l2.5 -2.5" />
    </svg>
  );
}
