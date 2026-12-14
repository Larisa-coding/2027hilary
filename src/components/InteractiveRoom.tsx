import type { ReactNode } from 'react';
import { COPY } from '../data/copy';
import { HOTSPOT_LABELS } from '../data/clues';
import { HOTSPOT_IDS, type HotspotId } from '../types';
import { cls } from '../utils/cls';
import {
  ArmchairArt,
  BookshelfArt,
  LampsArt,
  PlantsArt,
  RoomTreeArt,
  ShelvesArt,
  SillArt,
  SofaArt,
  TableArt,
  TvArt,
  WardrobeArt,
  WindowArt,
} from './roomArt';
import styles from './InteractiveRoom.module.css';

const ART: Record<HotspotId, (guide: boolean) => ReactNode> = {
  sofa: () => <SofaArt />,
  table: () => <TableArt />,
  tv: () => <TvArt />,
  tree: () => <RoomTreeArt />,
  bookshelf: () => <BookshelfArt />,
  armchair: () => <ArmchairArt />,
  window: () => <WindowArt />,
  sill: (guide) => <SillArt showGift={guide} />,
  plants: () => <PlantsArt />,
  wardrobe: () => <WardrobeArt />,
  shelves: () => <ShelvesArt />,
  lamp: () => <LampsArt />,
};

type InteractiveRoomProps = {
  guideSill: boolean;
  noteFresh: boolean;
  onPick: (id: HotspotId) => void;
};

export const InteractiveRoom = ({ guideSill, noteFresh, onPick }: InteractiveRoomProps) => {
  const handlePick = (id: HotspotId) => onPick(id);

  return (
    <div className={styles.stage}>
      <div className={styles.hall} aria-hidden="true" />
      <div className={styles.rug} aria-hidden="true" />
      {HOTSPOT_IDS.map((id) => {
        const guided = id === 'sill' && guideSill;
        const label = id === 'table' && noteFresh ? 'Записка на журнальном столе' : HOTSPOT_LABELS[id];
        return (
          <button
            key={id}
            type="button"
            className={cls(styles.hotspot, styles[id], guided && styles.guided, id === 'table' && noteFresh && styles.fresh)}
            onClick={() => handlePick(id)}
            aria-label={guided ? `${label}. ${COPY.guide}` : label}
            data-testid={`hotspot-${id}`}
            data-guide={guided ? 'true' : 'false'}
          >
            {ART[id](guideSill)}
            {guided && <span className={styles.arrow}>Сюда</span>}
          </button>
        );
      })}
    </div>
  );
};
