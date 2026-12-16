import React, { useCallback, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Check, Ruler, Rows3 } from 'lucide-react';
import { DISCOVER_ITEMS, TOPICS } from '@/lib/timelineItems';
import { getDiscovered, getRead, markDiscovered } from '@/lib/discovery';
import { readJson, writeJson } from '@/lib/storage';
import CompactTimeline from '@/components/timeline/CompactTimeline';
import ScaleTimeline from '@/components/timeline/ScaleTimeline';
import LearnSheet from '@/components/timeline/LearnSheet';

const TOPICS_KEY = 'geozeit_discover_topics';

// Entdecken: ein Zeitstrahl, zwei Ansichten (kompakt / im Maßstab), Themen als Filter.
export default function Discover() {
  const [params, setParams] = useSearchParams();
  const scale = params.get('ansicht') === 'massstab';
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
    <div className="relative flex min-h-0 flex-1 flex-col">
      <div className="hide-scrollbar mx-auto flex w-full max-w-2xl flex-shrink-0 gap-2 overflow-x-auto px-4 pb-1 pt-1">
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

      {scale
        ? <ScaleTimeline items={items} discovered={discovered} onDiscover={onDiscover} onOpen={onOpen} trailing={trailing} />
        : <CompactTimeline items={items} read={read} onOpen={onOpen} trailing={trailing} />}

      <div className="pointer-events-none absolute inset-x-0 bottom-3 z-30 flex justify-center">
        <button onClick={() => setParams(scale ? {} : { ansicht: 'massstab' }, { replace: true })}
          className="pointer-events-auto flex h-11 items-center gap-2 rounded-full bg-foreground px-5 text-sm font-semibold text-background shadow-lg">
          {scale ? <><Rows3 className="h-4 w-4" /> Kompakte Ansicht</> : <><Ruler className="h-4 w-4" /> Im echten Maßstab</>}
        </button>
      </div>

      <LearnSheet items={items} openId={openId} onOpen={onOpen} onClose={onClose} />
    </div>
  );
}
