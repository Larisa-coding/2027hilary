import type { ReactNode } from 'react';
import type { HouseId } from '../types';
import { cls } from '../utils/cls';
import { ArenaArt, BlockHouseArt, MemoryHouseArt, SchoolArt, SecretHouseArt } from './HouseArt';
import styles from './VillageHouse.module.css';

const ART: Record<HouseId, ReactNode> = {
  minecraft: <BlockHouseArt />,
  hockey: <ArenaArt />,
  school: <SchoolArt />,
  memory: <MemoryHouseArt />,
  secret: <SecretHouseArt />,
};

type VillageHouseProps = {
  id: HouseId;
  title: string;
  hint: string;
  done: boolean;
  locked: boolean;
  interactive: boolean;
  onSelect: (id: HouseId) => void;
};

export const VillageHouse = ({ id, title, hint, done, locked, interactive, onSelect }: VillageHouseProps) => {
  const handleClick = () => onSelect(id);
  const label = locked ? `${title}. Закрыто` : done ? `${title}. Пройдено` : title;

  const body = (
    <>
      <span className={styles.art}>{ART[id]}</span>
      <span className={styles.sign}>{title}</span>
      <span className={styles.hint}>{hint}</span>
      {done && <span className={styles.badge}>Пройдено</span>}
      {locked && <span className={styles.lock}>Закрыто</span>}
    </>
  );

  if (!interactive) {
    return (
      <div className={styles.house} aria-hidden="true">
        {body}
      </div>
    );
  }

  return (
    <button
      type="button"
      className={cls(styles.house, done && styles.done, locked && styles.locked)}
      onClick={handleClick}
      aria-label={label}
      data-testid={`house-${id}`}
    >
      {body}
    </button>
  );
};
