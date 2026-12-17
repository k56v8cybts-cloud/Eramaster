import React, { useCallback, useMemo, useState } from 'react';
import { Check } from 'lucide-react';
import { DISCOVER_ITEMS, TOPICS } from '@/lib/timelineItems';
import { getDiscovered, getRead, markDiscovered } from '@/lib/discovery';
import { readJson, writeJson } from '@/lib/storage';
import { isRelative, saveRelative } from '@/lib/timeScale';
import CompactTimeline from '@/components/timeline/CompactTimeline';
import ScaleTimeline from '@/components/timeline/ScaleTimeline';
import ScaleSwitch from '@/components/timeline/ScaleSwitch';
import LearnSheet from '@/components/timeline/LearnSheet';
import SubPage from '@/components/layout/SubPage';

const TOPICS_KEY = 'geozeit_discover_topics';

// Entdecken: ein Zeitstrahl, zwei Ansichten (kompakt / im Maßstab), Themen als Filter.
export default function Discover() {
  const [scale, setScale] = useState(isRelative);
  const [topics, setTopics] = useState(() => readJson(TOPICS_KEY, TOPICS.map((t) => t.id)));
  const [openId, setOpenId] = useState(null);
  const [discovered, setDiscovered] = useState(getDiscovered);
  const [read, setRead] = useState(getRead);

  const items = useMemo(() => DISCOVER_ITEMS.filter((i) => i.topic === 'units' || topics.includes(i.topic)), [topics]);

  const toggleTopic = (id) => {
    const next = topics.includes(id) ? topics.filter((t) => t !== id) : [...topics, id];
    setTopics(next);
    writeJson(TOPICS_KEY, next);
  };

  const onDiscover = useCallback((id) => { if (markDiscovered(id)) setDiscovered(getDiscovered()); }, []);
  const onOpen = useCallback((id) => setOpenId(id), []);
  const onClose = () => {
    setOpenId(null);
    setRead(getRead());
    setDiscovered(getDiscovered());
  };

  const seen = scale ? discovered : read;
  const seenCount = items.filter((i) => seen.has(i.id)).length;
  // kurz mit Häkchen (wie in der Liste), damit „Proterozoikum › Paläoproterozoikum" auch auf schmalen Handys passt
  const trailing = (
    <span className="flex items-center gap-1" role="img" aria-label={`${seenCount} von ${items.length} ${scale ? 'entdeckt' : 'gelesen'}`}>
      <Check className="h-3.5 w-3.5" aria-hidden="true" />{seenCount}/{items.length}
    </span>
  );

  return (
    <SubPage title="Zeitstrahl" backTo="/mehr" fill
      action={<span className="mr-2 block"><ScaleSwitch on={scale} onChange={(on) => { saveRelative(on); setScale(on); }} /></span>}>
      <div className="mx-auto w-full max-w-2xl flex-shrink-0">
        <div className="hide-scrollbar flex gap-2 overflow-x-auto px-4 py-1">
          {TOPICS.map((t) => {
            const on = topics.includes(t.id);
            return (
              <button key={t.id} onClick={() => toggleTopic(t.id)} aria-pressed={on}
                className={`flex h-9 flex-shrink-0 items-center gap-1.5 rounded-full border px-2.5 text-[13px] font-medium transition-colors ${on ? 'border-transparent bg-muted text-foreground' : 'border-border text-muted-foreground'}`}>
                <span className="h-2.5 w-2.5 rounded-full" style={on ? { backgroundColor: t.color } : { boxShadow: `inset 0 0 0 1.5px ${t.color}` }} />
                {t.label}
              </button>
            );
          })}
        </div>
      </div>

      {scale
        ? <ScaleTimeline items={items} onDiscover={onDiscover} onOpen={onOpen} trailing={trailing} />
        : <CompactTimeline items={items} onOpen={onOpen} trailing={trailing} />}

      <LearnSheet items={items} openId={openId} onOpen={onOpen} onClose={onClose} />
    </SubPage>
  );
}
