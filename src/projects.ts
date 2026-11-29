export type Project = {
  /** Folder-style name shown under the icon. */
  name: string
  title: string
  summary: string
  /** Path inside `public/`. */
  icon: string
  tech: string[]
  highlights: string[]
  files: { name: string; description: string }[]
  links?: { label: string; href: string }[]
}

export const projects: Project[] = [
  {
    name: 'gym-occupancy-tracker',
    title: 'Gym Occupancy Tracker',
    summary:
      'A background tool for macOS that watches how busy the Laurier Athletics gym is and sends a desktop notification whenever the crowd level changes, so I know when it’s a good time to go.',
    icon: 'projects/gym-occupancy-tracker.png',
    tech: ['Python', 'Requests', 'BeautifulSoup', 'zsh', 'macOS notifications'],
    highlights: [
      'Scrapes the live occupancy chart from the Laurier Athletics facility page and turns its ratio into a percentage.',
      'Sorts the reading into Low (≤ 30%), Moderate (≤ 50%) or High, and only notifies when that status changes.',
      'Checks every 10 seconds in the background; one shell script starts or stops it and confirms with a notification.',
      'Ships its own notifier app bundle with a custom dumbbell icon, so alerts look like a native macOS app.',
    ],
    files: [
      { name: 'Gymtracker.py', description: 'Fetches and parses the occupancy page' },
      { name: 'Notifier.py', description: 'Polling loop and change-only notifications' },
      { name: 'toggle_tracker.sh', description: 'Starts or stops the tracker in the background' },
      { name: 'GymNotifier.app', description: 'Notification app with the custom icon' },
    ],
  },
]
