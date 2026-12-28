/** Other people's things the user took part in, grouped by how they took part. */
import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { productById, type ProductId } from '@/config/products';
import { cn } from '@/lib/utils';

export interface Participation {
  id: string;
  kind: 'card' | 'invitation' | 'registry';
  role: string;
  title: string | null;
  from: string | null;
  path: string;
}

const PREVIEW = 3;

const ROLE_LABEL: Record<string, string> = {
  received: 'For you',
  signed: 'Signed',
  going: 'Going',
  maybe: 'Maybe',
  not_going: "Can't go",
  voted: 'Voted',
  bought: 'Bought',
  reserved: 'Reserved',
};

const GROUPS: { title: string; product: ProductId; has: (item: Participation) => boolean }[] = [
  { title: 'Cards for you', product: 'one_on_one', has: item => item.role === 'received' },
  { title: 'Cards you signed', product: 'group', has: item => item.role === 'signed' },
  { title: 'Invitations', product: 'invitation', has: item => item.kind === 'invitation' },
  { title: 'Gifts', product: 'registry', has: item => item.kind === 'registry' },
];

const Group: React.FC<{ title: string; product: ProductId; items: Participation[] }> = ({
  title,
  product,
  items,
}) => {
  const [expanded, setExpanded] = useState(false);
  const shown = expanded ? items : items.slice(0, PREVIEW);

  return (
    <section>
      <div className="mb-3 flex items-baseline justify-between gap-3">
        <h2 className="text-2xl text-foreground">{title}</h2>
        {items.length > PREVIEW && (
          <button
            type="button"
            className="text-sm underline"
            onClick={() => setExpanded(!expanded)}
          >
            {expanded ? 'Show less' : `See all ${items.length}`}
          </button>
        )}
      </div>
      <ul className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {shown.map(item => (
          <li key={item.id}>
            {/* Dashed, unlike the user's own cards, so the two are never mistaken. */}
            <Link
              to={item.path}
              className="block h-full overflow-hidden rounded-2xl border-2 border-dashed border-ink bg-card hover:bg-muted"
            >
              <span
                aria-hidden="true"
                className="block h-3"
                style={{ backgroundColor: productById[product].colorVar }}
              />
              <span className="block p-4">
                <span className="block truncate text-lg font-semibold">{item.title}</span>
                <span className="mt-2 flex items-center justify-between gap-2">
                  <span className="truncate text-sm text-muted-foreground">
                    {item.from && `from ${item.from}`}
                  </span>
                  <span className="shrink-0 rounded-full border border-ink px-2 text-xs font-bold">
                    {ROLE_LABEL[item.role] ?? item.role}
                  </span>
                </span>
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
};

export const JoinedTab: React.FC<{ items: Participation[] }> = ({ items }) => (
  <div className="flex flex-col gap-10">
    {GROUPS.map(group => {
      const members = items.filter(group.has);
      return members.length > 0 ? (
        <Group key={group.title} title={group.title} product={group.product} items={members} />
      ) : null;
    })}
  </div>
);

export const HomeTabs: React.FC<{ joined: boolean; madeCount: number; joinedCount: number }> = ({
  joined,
  madeCount,
  joinedCount,
}) => (
  <nav
    aria-label="Whose creations"
    className="flex w-full overflow-hidden rounded-full border-2 border-ink bg-card sm:w-auto sm:self-start"
  >
    {[
      { tab: 'made', label: 'Made by me', count: madeCount, active: !joined },
      { tab: 'joined', label: 'I took part in', count: joinedCount, active: joined },
    ].map(({ tab, label, count, active }) => (
      <Link
        key={tab}
        to={`/dashboard?tab=${tab}`}
        aria-current={active ? 'page' : undefined}
        className={cn(
          'flex-1 whitespace-nowrap px-4 py-2 text-center text-sm font-bold sm:px-6',
          active ? 'bg-ink text-paper' : 'hover:bg-muted'
        )}
      >
        {label} · {count}
      </Link>
    ))}
  </nav>
);
