import { COPY } from '../data/copy';
import { useSound } from '../hooks/useSound';
import styles from './SoundControl.module.css';

export const SoundControl = () => {
  const { muted, toggleMute, musicMuted, musicOn, nextTune, prevTune, toggleMusicMute } = useSound();

  const handleToggle = () => toggleMute();
  const handlePrev = () => prevTune();
  const handleNext = () => nextTune();
  const handleMusic = () => toggleMusicMute();

  return (
    <div className={styles.cluster} data-testid="audio-controls" data-playing={musicOn ? 'true' : 'false'}>
      <div className={styles.row}>
        <div className={styles.playlist} data-testid="playlist" aria-label="Мелодия">
          <button
            type="button"
            className={styles.step}
            onClick={handlePrev}
            aria-label={COPY.musicPrev}
            data-music-control="true"
            data-testid="tune-prev"
          >
            ‹
          </button>
          <button
            type="button"
            className={styles.step}
            onClick={handleMusic}
            aria-pressed={!musicMuted}
            aria-label={musicMuted ? COPY.musicUnmute : COPY.musicMute}
            data-music-control="true"
            data-testid="tune-mute"
          >
            {musicMuted ? '×' : '♪'}
          </button>
          <button
            type="button"
            className={styles.step}
            onClick={handleNext}
            aria-label={COPY.musicNext}
            data-music-control="true"
            data-testid="tune-next"
          >
            ›
          </button>
        </div>
        <button
          type="button"
          className={styles.sound}
          onClick={handleToggle}
          aria-pressed={!muted}
          aria-label={muted ? COPY.soundOff : COPY.soundOn}
          data-sound-toggle="true"
          data-testid="mute-toggle"
        >
          <span className={styles.soundFull}>{muted ? COPY.soundLabelOff : COPY.soundLabelOn}</span>
          <span className={styles.soundShort}>{muted ? 'Выкл' : 'Звук'}</span>
        </button>
      </div>
    </div>
  );
};
