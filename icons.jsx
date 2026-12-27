// icons.jsx — original stroke icon set
const ICON_PATHS = {
  // info + feedback
  info: <><circle cx="12" cy="12" r="8.5"/><path d="M12 11v5.5"/><path d="M12 7.7v.1"/></>,
  issue: <><path d="M4 5.5h16v10.5H10.5L6 19.5V16H4z"/><path d="M12 8.2v3.6"/><path d="M12 13.9v.1"/></>,
  termbase: <><path d="M5 5a2 2 0 0 1 2-2h12v15H7a2 2 0 0 0-2 2z"/><path d="M5 20a2 2 0 0 0 2 1.5h12V18"/><path d="M9.6 13.5l2.4-6 2.4 6M10.5 11.4h3"/></>,
  // purpose-specific icons (batch 2: one meaning per icon)
  transversion: <><path d="M13 3.5H5v17h6"/><path d="M13 3.5l4 4V11"/><path d="M13 3.5v4h4"/><path d="M8 9.5h3M8 13h3"/><path d="M14 16.5h7M18.5 14L21 16.5 18.5 19"/></>,
  autonomous: <><path d="M20 12a8 8 0 1 1-2.34-5.66"/><path d="M20 4v4.5h-4.5"/><path d="M10.2 9v6l4.8-3z"/></>,
  split: <><path d="M12 3v6.5"/><path d="M12 9.5L6.5 15v5.5M12 9.5l5.5 5.5v5.5"/><path d="M4.5 18.5l2 2 2-2M15.5 18.5l2 2 2-2"/></>,
  tag: <><path d="M3.5 12.2V4.5a1 1 0 0 1 1-1h7.7l8.3 8.3a1.5 1.5 0 0 1 0 2.1l-6.6 6.6a1.5 1.5 0 0 1-2.1 0z"/><circle cx="8" cy="8" r="1.3"/></>,
  ruler: <><rect x="2.5" y="8" width="19" height="8" rx="1.5"/><path d="M6.5 8v3M10 8v4M13.5 8v3M17 8v4"/></>,
  copy: <><rect x="8.5" y="8.5" width="12" height="12" rx="2"/><path d="M15.5 8.5v-3a2 2 0 0 0-2-2h-8a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h3"/></>,
  sheet: <><rect x="4" y="3.5" width="16" height="17" rx="2"/><path d="M4 9h16M4 14.5h16M10 9v11.5"/></>,
  panel_right: <><rect x="3" y="3" width="18" height="18" rx="2"/><path d="M15 3v18"/></>,
  undo: <><path d="M9 14 4 9l5-5"/><path d="M4 9h10.5a5.5 5.5 0 0 1 5.5 5.5a5.5 5.5 0 0 1-5.5 5.5H11"/></>,
  redo: <><path d="m15 14 5-5-5-5"/><path d="M20 9H9.5A5.5 5.5 0 0 0 4 14.5A5.5 5.5 0 0 0 9.5 20H13"/></>,
  layout: <><rect x="3.5" y="4" width="17" height="16" rx="2"/><path d="M3.5 9h17M9.5 9v11"/></>,
  // workspace identities — one per workspace, used for nothing else (D-012)
  ws_clearance: <><path d="M4 5h16v11H10.5L6 19.5V16H4z"/><path d="M8.6 10.6l2.3 2.3 4.6-4.6"/></>,
  ws_memos: <><path d="M6 3.5h8.5L19 8v12.5H6z"/><path d="M14.5 3.5V8H19"/><path d="M9 12h7M9 15.5h7M9 8.5h2.5"/></>,
  ws_briefings: <><rect x="6" y="3.5" width="13.5" height="17" rx="2"/><path d="M6 8H4M6 12H4M6 16H4"/><path d="M10 8.5h6M10 12h6"/></>,
  ws_language: <><path d="M3.5 4h10v7.5H9L6 14v-2.5H3.5z"/><path d="M13.5 9h7v7.5h-2V19l-3-2.5h-4V14"/><path d="M6.4 9.5l2.1-4.2 2.1 4.2M7.1 8.2h2.8"/></>,
  ws_knowledge: <><path d="M12 6.5C10 5 7 4.6 4 5v13.5c3-.4 6 0 8 1.5 2-1.5 5-1.9 8-1.5V5c-3-.4-6 0-8 1.5z"/><path d="M12 6.5V20"/></>,
  ws_upload: <><path d="M7.5 18.5a4.5 4.5 0 0 1-.7-8.95A6 6 0 0 1 18.4 9.6 4 4 0 0 1 17.5 18.5"/><path d="M12 12.5V20M9.2 15.2L12 12.4l2.8 2.8"/></>,
  ws_teams: <><circle cx="12" cy="8" r="3"/><circle cx="5.5" cy="10.2" r="2.1"/><circle cx="18.5" cy="10.2" r="2.1"/><path d="M6.6 19.5a5.4 5.4 0 0 1 10.8 0"/><path d="M2.5 18.2a3.4 3.4 0 0 1 4-3.3M21.5 18.2a3.4 3.4 0 0 0-4-3.3"/></>,
  ws_requests: <><path d="M3.5 13.5L6 6h12l2.5 7.5V19a1.5 1.5 0 0 1-1.5 1.5H5A1.5 1.5 0 0 1 3.5 19z"/><path d="M3.5 13.5h5l1 2h5l1-2h5"/><path d="M12 6v5.5M9.6 9.2L12 11.6l2.4-2.4"/></>,
  ws_triage: <><path d="M3.5 4.5h17L14 12.3v5.4l-4 2.3v-7.7z"/></>,
  ws_content: <><path d="M3.5 7A1.5 1.5 0 0 1 5 5.5h5l2 2.5h7A1.5 1.5 0 0 1 20.5 9.5V18a1.5 1.5 0 0 1-1.5 1.5H5A1.5 1.5 0 0 1 3.5 18z"/><path d="M3.5 11h17"/></>,
  archive: <><rect x="3" y="4" width="18" height="4.5" rx="1.2"/><path d="M5 8.5v9.5a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8.5"/><path d="M10 12.5h4"/></>,
  user_plus: <><circle cx="10" cy="8" r="3.6"/><path d="M3.5 19.5a6.5 6.5 0 0 1 11.6-4"/><path d="M18 14v6M15 17h6"/></>,
  check_circle: <><circle cx="12" cy="12" r="8.5"/><path d="M8.3 12.3l2.5 2.5 5-5"/></>,
  grid: <><rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/></>,
  check_square: <><path d="M9 11.5l2 2 4.5-4.5"/><rect x="3.5" y="3.5" width="17" height="17" rx="4"/></>,
  layers: <><path d="M12 3l8.5 4.5L12 12 3.5 7.5 12 3z"/><path d="M4 12l8 4.2L20 12"/><path d="M4 16.5l8 4.2 8-4.2"/></>,
  tools: <><path d="M14.5 6.5a3.5 3.5 0 0 0-4.6 4.6l-6 6 2.5 2.5 6-6a3.5 3.5 0 0 0 4.6-4.6l-2.2 2.2-2-2 2.2-2.2z"/></>,
  chart: <><path d="M4 20h16"/><rect x="5" y="11" width="3.2" height="6" rx="1"/><rect x="10.4" y="7" width="3.2" height="10" rx="1"/><rect x="15.8" y="13" width="3.2" height="4" rx="1"/></>,
  search: <><circle cx="11" cy="11" r="7"/><path d="M20 20l-3.6-3.6"/></>,
  rows_full: <><rect x="4" y="4.5" width="16" height="6.5" rx="1.5"/><rect x="4" y="13.5" width="16" height="6.5" rx="1.5"/></>,
  menu: <><path d="M4 6.5h16M4 12h16M4 17.5h16"/></>,
  home: <><path d="M4 10.5L12 4l8 6.5"/><path d="M6 9v10.5h4.5v-5.5h3v5.5H18V9"/></>,
  bell: <><path d="M18 8.5a6 6 0 1 0-12 0c0 5-2 6.5-2 6.5h16s-2-1.5-2-6.5z"/><path d="M10 19a2 2 0 0 0 4 0"/></>,
  message: <><path d="M4 5.5h16v10H9l-4 3.5v-3.5H4z" /></>,
  apps: <><circle cx="6" cy="6" r="1.6"/><circle cx="12" cy="6" r="1.6"/><circle cx="18" cy="6" r="1.6"/><circle cx="6" cy="12" r="1.6"/><circle cx="12" cy="12" r="1.6"/><circle cx="18" cy="12" r="1.6"/><circle cx="6" cy="18" r="1.6"/><circle cx="12" cy="18" r="1.6"/><circle cx="18" cy="18" r="1.6"/></>,
  plus: <><path d="M12 5v14M5 12h14"/></>,
  chevron_down: <><path d="M6 9.5l6 6 6-6"/></>,
  chevron_up: <><path d="M6 14.5l6-6 6 6"/></>,
  chevron_right: <><path d="M9.5 6l6 6-6 6"/></>,
  chevron_left: <><path d="M14.5 6l-6 6 6 6"/></>,
  calendar: <><rect x="3.5" y="5" width="17" height="15.5" rx="3"/><path d="M3.5 9.5h17M8 3v4M16 3v4"/></>,
  columns: <><rect x="3.5" y="4" width="5" height="16" rx="1.5"/><rect x="9.5" y="4" width="5" height="16" rx="1.5"/><rect x="15.5" y="4" width="5" height="16" rx="1.5"/></>,
  filter: <><path d="M4 5.5h16l-6 7v5l-4 2v-7l-6-7z"/></>,
  clock: <><circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/></>,
  alert: <><path d="M12 3.5L21 19H3L12 3.5z"/><path d="M12 9.5v4M12 16.5v.5"/></>,
  minus: <><path d="M5 12h14"/></>,
  paperclip: <><path d="M19 11l-7.5 7.5a4 4 0 0 1-5.7-5.7L13 5.6a2.6 2.6 0 0 1 3.7 3.7l-7.2 7.2a1.2 1.2 0 0 1-1.7-1.7l6.6-6.6"/></>,
  comment: <><path d="M20 12a7 7 0 0 1-9.6 6.5L4 20l1.5-4.4A7 7 0 1 1 20 12z"/></>,
  arrow_up: <><path d="M12 19V5M6 11l6-6 6 6"/></>,
  arrow_down: <><path d="M12 5v14M6 13l6 6 6-6"/></>,
  arrow_right: <><path d="M5 12h14M13 6l6 6-6 6"/></>,
  arrow_left: <><path d="M19 12H5M11 6l-6 6 6 6"/></>,
  trend_up: <><path d="M3 17l6-6 4 4 8-8"/><path d="M16 7h5v5"/></>,
  users: <><circle cx="9" cy="8" r="3.2"/><path d="M3.5 19a5.5 5.5 0 0 1 11 0"/><path d="M16 5.2a3.2 3.2 0 0 1 0 6M16.5 19a5.5 5.5 0 0 0-2-4.3"/></>,
  user: <><circle cx="12" cy="8" r="3.4"/><path d="M5 19.5a7 7 0 0 1 14 0"/></>,
  folder: <><path d="M3.5 7a2 2 0 0 1 2-2h3.2l2 2.2H19a2 2 0 0 1 2 2V17a2 2 0 0 1-2 2H5.5a2 2 0 0 1-2-2V7z"/></>,
  file: <><path d="M6 3.5h7l5 5V20a1 1 0 0 1-1 1H6a1 1 0 0 1-1-1V4.5a1 1 0 0 1 1-1z"/><path d="M13 3.5V9h5"/></>,
  check: <><path d="M5 12.5l4.5 4.5L19 7.5"/></>,
  x: <><path d="M6 6l12 12M18 6L6 18"/></>,
  // AI: "sparkles" — one large and one small four-point star (industry-standard AI mark), filled so it holds up at 12–16px
  sparkle: <g fill="currentColor" stroke="none"><path d="M10 4.5C10.7 10.4 12.9 12.6 19 13.75C12.9 14.9 10.7 17.1 10 23C9.3 17.1 7.1 14.9 1 13.75C7.1 12.6 9.3 10.4 10 4.5Z"/><path d="M18.5 1.5C18.8 4 19.9 5.1 22.5 5.4C19.9 5.7 18.8 6.8 18.5 9.3C18.2 6.8 17.1 5.7 14.5 5.4C17.1 5.1 18.2 4 18.5 1.5Z"/></g>,
  star: <><path d="M12 3.6l2.6 5.3 5.8.85-4.2 4.1 1 5.75L12 16.9l-5.2 2.7 1-5.75-4.2-4.1 5.8-.85z"/></>,
  star_fill: <><path d="M12 3.6l2.6 5.3 5.8.85-4.2 4.1 1 5.75L12 16.9l-5.2 2.7 1-5.75-4.2-4.1 5.8-.85z" fill="currentColor"/></>,
  collections: <><rect x="3.5" y="6.5" width="17" height="13" rx="2.5"/><path d="M6.5 6.5V4.5h11v2M5 10h14"/></>,
  device: <><rect x="3.5" y="4.5" width="13" height="15" rx="2"/><path d="M16.5 9h2.5a1.5 1.5 0 0 1 1.5 1.5v8a1 1 0 0 1-1 1h-4"/><path d="M7 8h6M7 11.5h4"/></>,
  files: <><path d="M8 3.5h6l4 4V17a1.5 1.5 0 0 1-1.5 1.5h-8.5A1.5 1.5 0 0 1 6.5 17V5A1.5 1.5 0 0 1 8 3.5z"/><path d="M14 3.5V8h4M4 7v12a1.5 1.5 0 0 0 1.5 1.5H14"/></>,
  list: <><path d="M8.5 6.5h11M8.5 12h11M8.5 17.5h11"/><circle cx="4.5" cy="6.5" r="1.1"/><circle cx="4.5" cy="12" r="1.1"/><circle cx="4.5" cy="17.5" r="1.1"/></>,
  bookmark: <><path d="M6.5 4.5h11a1 1 0 0 1 1 1v14l-6.5-4.2L5.5 19.5v-14a1 1 0 0 1 1-1z"/></>,
  sliders: <><path d="M4 7.5h8M16.5 7.5H20M4 16.5h3.5M12 16.5h8"/><circle cx="14" cy="7.5" r="2.1"/><circle cx="9.5" cy="16.5" r="2.1"/></>,
  image: <><rect x="3.5" y="4.5" width="17" height="15" rx="2.5"/><circle cx="8.5" cy="9.5" r="1.6"/><path d="M4 17l4.5-4 3 2.5L15 11l5 5"/></>,
  video: <><rect x="3" y="5.5" width="13" height="13" rx="2.5"/><path d="M16 10l5-3v10l-5-3z"/></>,
  mail: <><rect x="3.5" y="5.5" width="17" height="13" rx="2.5"/><path d="M4 7l8 5.5L20 7"/></>,
  audio: <><path d="M9 17V6.5l9-2V15"/><circle cx="6" cy="17" r="3"/><circle cx="15" cy="15" r="3"/></>,
  code: <><path d="M9 8l-4 4 4 4M15 8l4 4-4 4"/></>,
  flame: <><path d="M12 3c3 3.5 5 6 5 9a5 5 0 0 1-10 0c0-1.6.8-3 2-4 .2 1 .8 1.7 1.6 2 0-2.4.3-4.3 1.4-7z"/></>,
  inbox: <><path d="M3.5 13.5L6 5.5a2 2 0 0 1 1.9-1.4h8.2A2 2 0 0 1 18 5.5l2.5 8"/><path d="M3.5 13.5H8a1 1 0 0 1 1 1 2 2 0 0 0 2 2h2a2 2 0 0 0 2-2 1 1 0 0 1 1-1h4.5v4a2 2 0 0 1-2 2H5.5a2 2 0 0 1-2-2v-4z"/></>,
  // Lucide "settings" (D-086)
  settings_lucide: <><path d="M12.22 2h-.44a2 2 0 0 0-2 2v.18a2 2 0 0 1-1 1.73l-.43.25a2 2 0 0 1-2 0l-.15-.08a2 2 0 0 0-2.73.73l-.22.38a2 2 0 0 0 .73 2.73l.15.1a2 2 0 0 1 1 1.72v.51a2 2 0 0 1-1 1.74l-.15.09a2 2 0 0 0-.73 2.73l.22.38a2 2 0 0 0 2.73.73l.15-.08a2 2 0 0 1 2 0l.43.25a2 2 0 0 1 1 1.73V20a2 2 0 0 0 2 2h.44a2 2 0 0 0 2-2v-.18a2 2 0 0 1 1-1.73l.43-.25a2 2 0 0 1 2 0l.15.08a2 2 0 0 0 2.73-.73l.22-.39a2 2 0 0 0-.73-2.73l-.15-.08a2 2 0 0 1-1-1.74v-.5a2 2 0 0 1 1-1.74l.15-.09a2 2 0 0 0 .73-2.73l-.22-.38a2 2 0 0 0-2.73-.73l-.15.08a2 2 0 0 1-2 0l-.43-.25a2 2 0 0 1-1-1.73V4a2 2 0 0 0-2-2z"/><circle cx="12" cy="12" r="3"/></>,
  // Lucide "settings" (D-148)
  settings: <><path d="M12.22 2h-.44a2 2 0 0 0-2 2v.18a2 2 0 0 1-1 1.73l-.43.25a2 2 0 0 1-2 0l-.15-.08a2 2 0 0 0-2.73.73l-.22.38a2 2 0 0 0 .73 2.73l.15.1a2 2 0 0 1 1 1.72v.51a2 2 0 0 1-1 1.74l-.15.09a2 2 0 0 0-.73 2.73l.22.38a2 2 0 0 0 2.73.73l.15-.08a2 2 0 0 1 2 0l.43.25a2 2 0 0 1 1 1.73V20a2 2 0 0 0 2 2h.44a2 2 0 0 0 2-2v-.18a2 2 0 0 1 1-1.73l.43-.25a2 2 0 0 1 2 0l.15.08a2 2 0 0 0 2.73-.73l.22-.39a2 2 0 0 0-.73-2.73l-.15-.08a2 2 0 0 1-1-1.74v-.5a2 2 0 0 1 1-1.74l.15-.09a2 2 0 0 0 .73-2.73l-.22-.38a2 2 0 0 0-2.73-.73l-.15.08a2 2 0 0 1-2 0l-.43-.25a2 2 0 0 1-1-1.73V4a2 2 0 0 0-2-2z"/><circle cx="12" cy="12" r="3"/></>,
  link: <><path d="M10 14a3.5 3.5 0 0 0 5 0l3-3a3.5 3.5 0 0 0-5-5l-1.5 1.5"/><path d="M14 10a3.5 3.5 0 0 0-5 0l-3 3a3.5 3.5 0 0 0 5 5l1.5-1.5"/></>,
  eye: <><path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12z"/><circle cx="12" cy="12" r="2.6"/></>,
  send: <><path d="M20 4L3.5 11l6.5 2.2L13 20l7-16z"/><path d="M10 13.2L20 4"/></>,
  flag: <><path d="M5 21V4M5 4h11l-2 3.5L16 11H5"/></>,
  history: <><path d="M3.5 12a8.5 8.5 0 1 0 2.6-6.1L3.5 8.5"/><path d="M3.5 4v4.5H8"/><path d="M12 8v4.2l2.8 1.6"/></>,
  pin: <><path d="M9 3.5h6l-1 5 3 3-5 1v6l-1.5 1.5L10 19v-6l-5-1 3-3-1-5z"/></>,
  download: <><path d="M12 4v10M8 11l4 4 4-4"/><path d="M5 19.5h14"/></>,
  external: <><path d="M14 4h6v6M20 4l-8 8"/><path d="M18 13.5V19a1.5 1.5 0 0 1-1.5 1.5h-11A1.5 1.5 0 0 1 4 19V8a1.5 1.5 0 0 1 1.5-1.5H11"/></>,
  megaphone: <><path d="M4 10.5v3a1.5 1.5 0 0 0 1.5 1.5H8l8 4.5V5L8 9.5H5.5A1.5 1.5 0 0 0 4 10.5z"/><path d="M8 15v3.3a1 1 0 0 0 1 1h1.4"/><path d="M18.5 9a3.4 3.4 0 0 1 0 6"/></>,
  pen: <><path d="M4 20l.9-3.6L15.4 5.9a2 2 0 0 1 2.8 0l-.1-.1a2 2 0 0 1 0 2.8L7.6 19.1 4 20z"/><path d="M14 7.4l2.6 2.6"/></>,
  shield: <><path d="M12 3.4l7 2.5v5c0 4.5-3 7.8-7 9.6-4-1.8-7-5.1-7-9.6v-5l7-2.5z"/><path d="M9 12l2 2 4-4"/></>,
  help: <><circle cx="12" cy="12" r="9"/><path d="M9.3 9.2a2.8 2.8 0 0 1 5.3 1c0 1.9-2.6 2.2-2.6 4"/><circle cx="12" cy="17.4" r="0.6" fill="currentColor" stroke="none"/></>,
  mic: <><rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5.5 11.5a6.5 6.5 0 0 0 13 0"/><path d="M12 18v3M8.5 21h7"/></>,
  gavel: <><path d="M14 4.5l5.5 5.5M11 7.5l5.5 5.5M9.5 9l3.5 3.5-5 5L4.5 14l5-5z"/><path d="M13.5 13l5 5M11 21h9"/></>,
  map: <><path d="M9 4.5L3.5 7v12.5L9 17l6 2.5 5.5-2.5V4.5L15 7 9 4.5z"/><path d="M9 4.5v12.5M15 7v12.5"/></>,
  polygon: <><path d="M12 3.2l8.2 6-3.1 9.6H6.9L3.8 9.2l8.2-6z"/></>,
  pin_loc: <><path d="M12 21s6.5-5.4 6.5-10.5a6.5 6.5 0 1 0-13 0C5.5 15.6 12 21 12 21z"/><circle cx="12" cy="10.5" r="2.5"/></>,
  upload: <><path d="M12 15.5V4M8 8l4-4 4 4"/><path d="M5 14v4.5a1.2 1.2 0 0 0 1.2 1.2h11.6A1.2 1.2 0 0 0 19 18.5V14"/></>,
  book: <><path d="M12 6.4C10.4 5 7.8 4.6 4.5 5.2v13c3.3-.6 5.9-.2 7.5 1.2"/><path d="M12 6.4C13.6 5 16.2 4.6 19.5 5.2v13c-3.3-.6-5.9-.2-7.5 1.2"/><path d="M12 6.4v13.2"/></>,
  globe: <><circle cx="12" cy="12" r="8.5"/><path d="M3.6 12h16.8"/><path d="M12 3.5c2.4 2.4 2.4 14.6 0 17M12 3.5c-2.4 2.4-2.4 14.6 0 17"/></>,
  signal: <><path d="M5 18.5v-2.5M9.5 18.5v-5.5M14 18.5v-8.5M18.5 18.5V6.5"/></>,
  pulse: <><path d="M3 12h4l2.5-6 4 13L16 12h5"/></>,
  database: <><ellipse cx="12" cy="6" rx="7" ry="3"/><path d="M5 6v12c0 1.6 3.1 3 7 3s7-1.4 7-3V6"/><path d="M5 12c0 1.6 3.1 3 7 3s7-1.4 7-3"/></>,
  bulb: <><path d="M9.5 18.5h5M10.5 21.5h3"/><path d="M12 3a6 6 0 0 0-3.6 10.8c.7.5 1.1 1.3 1.1 2.2h5c0-.9.4-1.7 1.1-2.2A6 6 0 0 0 12 3z"/></>,
  route: <><circle cx="6" cy="6" r="2.5"/><circle cx="18" cy="18" r="2.5"/><path d="M8.5 6H15a3 3 0 0 1 0 6H9a3 3 0 0 0 0 6h6.5"/></>,
  target: <><circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="3"/><path d="M12 1.5v3.5M12 19v3.5M1.5 12h3.5M19 12h3.5"/></>,
  zoom_in: <><circle cx="11" cy="11" r="7"/><path d="M20 20l-3.6-3.6M11 8v6M8 11h6"/></>,
  zoom_out: <><circle cx="11" cy="11" r="7"/><path d="M20 20l-3.6-3.6M8 11h6"/></>,
  save: <><path d="M5 4h11.5L20 7.5V20H4V4z"/><path d="M8 4v5h7.5V4"/><path d="M8 20v-6.5h8V20"/></>,
  pause: <><path d="M9 5.5v13M15 5.5v13"/></>,
  play: <><path d="M7.5 5.5l11 6.5-11 6.5z"/></>,
  trash: <><path d="M4 7h16M9 7V4.5h6V7M6.5 7l1 12.5h9l1-12.5"/></>,
  hand: <><path d="M8 11V5.5a1.5 1.5 0 0 1 3 0V11M11 10.5V4.5a1.5 1.5 0 0 1 3 0V11M14 11V6a1.5 1.5 0 0 1 3 0v7.5a6 6 0 0 1-6 6h-1a5 5 0 0 1-3.6-1.5L4 15.5a1.6 1.6 0 0 1 2.3-2.2L8 15"/></>,
  drag: <><circle cx="9" cy="6" r="1.4"/><circle cx="15" cy="6" r="1.4"/><circle cx="9" cy="12" r="1.4"/><circle cx="15" cy="12" r="1.4"/><circle cx="9" cy="18" r="1.4"/><circle cx="15" cy="18" r="1.4"/></>,
  text: <><path d="M5 6.5h14M5 6.5V5h14v1.5M12 6.5V19M9.5 19h5"/></>,
  sync: <><path d="M4 11a8 8 0 0 1 13.5-4.5L20 9M20 4v5h-5"/><path d="M20 13a8 8 0 0 1-13.5 4.5L4 15M4 20v-5h5"/></>,
  phone: <><rect x="6.5" y="2.5" width="11" height="19" rx="2.5"/><path d="M10.5 18.5h3"/></>,
  laptop: <><rect x="4" y="5" width="16" height="11" rx="1.8"/><path d="M2.5 19.5h19"/></>,
  tablet: <><rect x="5" y="3" width="14" height="18" rx="2.2"/><path d="M11 18h2"/></>,
  desktop: <><rect x="3" y="4" width="18" height="12" rx="1.8"/><path d="M9 20h6M12 16v4"/></>,
  harddrive: <><rect x="3" y="8" width="18" height="9" rx="2"/><path d="M7 12.5h.01M10.5 12.5h6.5"/></>,
  lock: <><rect x="4.5" y="10.5" width="15" height="9.5" rx="2"/><path d="M8 10.5V7.5a4 4 0 0 1 8 0v3"/></>,
  unlock: <><rect x="4.5" y="10.5" width="15" height="9.5" rx="2"/><path d="M8 10.5V7.5a4 4 0 0 1 7.5-1.8"/></>,
  fingerprint: <><path d="M5.5 11a6.5 6.5 0 0 1 13 0v1"/><path d="M8.5 11a3.5 3.5 0 0 1 7 0v2a9 9 0 0 0 .8 3.7"/><path d="M12 11v3a12 12 0 0 0 1 5"/><path d="M9 19.5A10 10 0 0 1 8.5 16v-5"/></>,
  cpu: <><rect x="7" y="7" width="10" height="10" rx="1.6"/><path d="M10 4v2M14 4v2M10 18v2M14 18v2M4 10h2M4 14h2M18 10h2M18 14h2"/></>,
  shield_check: <><path d="M12 3.4l7 2.5v5c0 4.5-3 7.8-7 9.6-4-1.8-7-5.1-7-9.6v-5l7-2.5z"/><path d="M9 12l2 2 4-4"/></>,
  beaker: <><path d="M9 3h6"/><path d="M10 3v6L4.8 18.2A1.6 1.6 0 0 0 6.2 20.7h11.6a1.6 1.6 0 0 0 1.4-2.5L14 9V3"/><path d="M7.4 15h9.2"/><circle cx="10.5" cy="17.3" r=".55" fill="currentColor" stroke="none"/><circle cx="13.6" cy="18.4" r=".55" fill="currentColor" stroke="none"/></>,
  flask: <><path d="M9 3h6"/><path d="M10 3v6L4.8 18.2A1.6 1.6 0 0 0 6.2 20.7h11.6a1.6 1.6 0 0 0 1.4-2.5L14 9V3"/></>,
  sun: <><circle cx="12" cy="12" r="4.2"/><path d="M12 2.6v2.3M12 19.1v2.3M4.6 4.6l1.6 1.6M17.8 17.8l1.6 1.6M2.6 12h2.3M19.1 12h2.3M4.6 19.4l1.6-1.6M17.8 6.2l1.6-1.6"/></>,
  cloud: <><path d="M7.4 18.5a4 4 0 0 1-.4-7.98A5.2 5.2 0 0 1 17 10.7a3.6 3.6 0 0 1-.1 7.8H7.4z"/></>,
  cloud_sun: <><circle cx="8" cy="7.4" r="2.9"/><path d="M8 2.3v1.3M3.1 7.4h1.3M4.5 3.9l.9.9M11.5 3.9l-.9.9"/><path d="M10.5 18.7a3.3 3.3 0 0 1-.4-6.6A4.4 4.4 0 0 1 18.3 12a3 3 0 0 1-.1 6.7h-7.7z"/></>,
  cloud_rain: <><path d="M7.6 15.6a3.7 3.7 0 0 1-.3-7.4A4.7 4.7 0 0 1 16.6 9a3.3 3.3 0 0 1 .2 6.6H7.6z"/><path d="M8.6 18.4l-.9 2.1M12 18.4l-.9 2.1M15.4 18.4l-.9 2.1"/></>,
  cloud_snow: <><path d="M7.6 15.6a3.7 3.7 0 0 1-.3-7.4A4.7 4.7 0 0 1 16.6 9a3.3 3.3 0 0 1 .2 6.6H7.6z"/><path d="M9 18.6h.01M12 19.6h.01M15 18.6h.01"/></>,
  moon: <><path d="M20 14.5A8 8 0 0 1 9.5 4 8 8 0 1 0 20 14.5z"/></>,
};

// Material Design Icons (pictogrammers.com/library/mdi, Apache 2.0) — filled 24x24 paths, stored locally
// so they always render. Add an icon here by its MDI name to use it: <Icon name="dots-grid"/>.
const MDI_PATHS = {
  'dots-vertical': 'M12,16A2,2 0 0,1 14,18A2,2 0 0,1 12,20A2,2 0 0,1 10,18A2,2 0 0,1 12,16M12,10A2,2 0 0,1 14,12A2,2 0 0,1 12,14A2,2 0 0,1 10,12A2,2 0 0,1 12,10M12,4A2,2 0 0,1 14,6A2,2 0 0,1 12,8A2,2 0 0,1 10,6A2,2 0 0,1 12,4Z',
  'translate': 'M12.87,15.07L10.33,12.56L10.36,12.53C12.1,10.59 13.34,8.36 14.07,6H17V4H10V2H8V4H1V6H12.17C11.5,7.92 10.44,9.75 9,11.35C8.07,10.32 7.3,9.19 6.69,8H4.69C5.42,9.63 6.42,11.17 7.67,12.56L2.58,17.58L4,19L9,14L12.11,17.11L12.87,15.07M18.5,10H16.5L12,22H14L15.12,19H19.87L21,22H23L18.5,10M15.88,17L17.5,12.67L19.12,17H15.88Z',
  'share-variant': 'M18,16.08C17.24,16.08 16.56,16.38 16.04,16.85L8.91,12.7C8.96,12.47 9,12.24 9,12C9,11.76 8.96,11.53 8.91,11.3L15.96,7.19C16.5,7.69 17.21,8 18,8A3,3 0 0,0 21,5A3,3 0 0,0 18,2A3,3 0 0,0 15,5C15,5.24 15.04,5.47 15.09,5.7L8.04,9.81C7.5,9.31 6.79,9 6,9A3,3 0 0,0 3,12A3,3 0 0,0 6,15C6.79,15 7.5,14.69 8.04,14.19L15.16,18.34C15.11,18.55 15.08,18.77 15.08,19C15.08,20.61 16.39,21.91 18,21.91C19.61,21.91 20.92,20.61 20.92,19A2.92,2.92 0 0,0 18,16.08Z',
  'undo': 'M12.5,8C9.85,8 7.45,9 5.6,10.6L2,7V16H11L7.38,12.38C8.77,11.22 10.54,10.5 12.5,10.5C16.04,10.5 19.05,12.81 20.1,16L22.47,15.22C21.08,11.03 17.15,8 12.5,8Z',
  'thumb-up-outline': 'M5,9V21H1V9H5M9,21A2,2 0 0,1 7,19V9C7,8.45 7.22,7.95 7.59,7.59L14.17,1L15.23,2.06C15.5,2.33 15.67,2.7 15.67,3.11L15.64,3.43L14.69,8H21C22.11,8 23,8.9 23,10V12C23,12.26 22.95,12.5 22.86,12.73L19.84,19.78C19.54,20.5 18.83,21 18,21H9M9,19H18.03L21,12V10H12.21L13.34,4.68L9,9.03V19Z',
  'thumb-down-outline': 'M19,15V3H23V15H19M15,3A2,2 0 0,1 17,5V15C17,15.55 16.78,16.05 16.41,16.41L9.83,23L8.77,21.94C8.5,21.67 8.33,21.3 8.33,20.88L8.36,20.57L9.31,16H3C1.89,16 1,15.1 1,14V12C1,11.74 1.05,11.5 1.14,11.27L4.16,4.22C4.46,3.5 5.17,3 6,3H15M15,5H5.97L3,12V14H11.78L10.65,19.32L15,14.97V5Z',
  'dots-grid': 'M6,4a2,2 0 1,1 0,4a2,2 0 1,1 0,-4ZM12,4a2,2 0 1,1 0,4a2,2 0 1,1 0,-4ZM18,4a2,2 0 1,1 0,4a2,2 0 1,1 0,-4ZM6,10a2,2 0 1,1 0,4a2,2 0 1,1 0,-4ZM12,10a2,2 0 1,1 0,4a2,2 0 1,1 0,-4ZM18,10a2,2 0 1,1 0,4a2,2 0 1,1 0,-4ZM6,16a2,2 0 1,1 0,4a2,2 0 1,1 0,-4ZM12,16a2,2 0 1,1 0,4a2,2 0 1,1 0,-4ZM18,16a2,2 0 1,1 0,4a2,2 0 1,1 0,-4Z',
};

function Icon({name, size=18, sw=1.75, style, className, fill}){
  const mdi = MDI_PATHS[name];
  if(mdi) return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" style={style} className={className} aria-hidden="true"><path d={mdi}/></svg>
  );
  const p = ICON_PATHS[name];
  // Fallback: any name not in the custom set renders from Material Design Icons
  // (https://pictogrammers.com/library/mdi/), e.g. <Icon name="dots-grid"/>.
  if(!p) return (
    <span className={'mdi mdi-'+name+(className?' '+className:'')} aria-hidden="true"
      style={{display:'inline-flex',alignItems:'center',justifyContent:'center',width:size,height:size,fontSize:size,lineHeight:1,flex:'none',...style}}></span>
  );
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill={fill||"none"}
      stroke="currentColor" strokeWidth={sw} strokeLinecap="round" strokeLinejoin="round"
      style={style} className={className} aria-hidden="true">{p}</svg>
  );
}

Object.assign(window, { Icon, ICON_PATHS, MDI_PATHS });
