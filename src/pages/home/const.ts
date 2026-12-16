import { RoutingPath } from 'shared/config';

export const PROJECTS = [
  {
    title: 'Import a messy file',
    description:
      'Takes 50,000 rows with mixed dates, typos and duplicates. You fix the 1,293 bad ones in place and download the rest clean.',
    path: RoutingPath.Import,
    sourcePath: 'widgets/customer-import',
    preview: '/previews/import.webp',
  },
  {
    title: 'A day plan for two people',
    description:
      'Drag jobs between people, undo, or use only the keyboard. When a colleague moves the same job first, nobody’s change is lost silently.',
    path: RoutingPath.Planner,
    sourcePath: 'widgets/job-planner',
    preview: '/previews/planner.webp',
  },
  {
    title: 'A year of sensor readings',
    description:
      '525,600 points in one chart you can zoom to the minute. It keeps the short overloads that an averaged chart hides.',
    path: RoutingPath.Sensors,
    sourcePath: 'widgets/sensor-explorer',
    preview: '/previews/sensors.webp',
  },
  {
    title: 'A chat that survives a lost connection',
    description:
      'Switch the connection off and keep writing. Messages send themselves when it is back, and your place in the conversation stays.',
    path: RoutingPath.Chat,
    sourcePath: 'widgets/chat',
    preview: '/previews/chat.webp',
  },
];

export const SERVICES = [
  {
    title: 'Fix a slow or messy frontend',
    description:
      'I measure first, then fix one thing at a time. Your product stays online while I work.',
  },
  {
    title: 'Build an app from your design',
    description:
      'You bring Figma and an API. I build every screen for phone and desktop, including loading, empty and error states.',
  },
  {
    title: 'Join your team on a contract',
    description:
      'Up to 40 hours a week. I take a task from the ticket to the release.',
  },
];

export const EXPERIENCE = [
  {
    title: 'Energy monitoring platform.',
    description:
      'I wrote most of the frontend: zoomable charts, Excel export, alerts, access roles and a full mobile version.',
  },
  {
    title: 'Social platform.',
    description:
      'In a larger team, I worked on chat, video calls, profiles and complex forms.',
  },
];
