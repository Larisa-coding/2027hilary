export type Track = {
  name: string;
  src: string;
};

export const OPENING_TRACK = 'nastelbom-christmas-christmas-theme-643249.mp3';

export const TRACKS: Track[] = [
  {
    name: 'loka_music-uplifting-christmas-640586.mp3',
    src: '/music/loka_music-uplifting-christmas-640586.mp3',
  },
  {
    name: 'nastelbom-christmas-christmas-theme-643249.mp3',
    src: '/music/nastelbom-christmas-christmas-theme-643249.mp3',
  },
  {
    name: 'starostin-happy-christmas-music-644899.mp3',
    src: '/music/starostin-happy-christmas-music-644899.mp3',
  },
];

export const openingTrackIndex = Math.max(
  0,
  TRACKS.findIndex((track) => track.name === OPENING_TRACK),
);
