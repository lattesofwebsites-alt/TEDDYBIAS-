import React, {useEffect, useState} from 'react';
import {FriendCompetition, FriendPrivacy, FriendRequest, FriendUser, PlayerState} from '../types';
import {uid} from '../utils/storage';
import {Ban, Check, Search, Shield, Swords, UserCheck, UserPlus, X} from 'lucide-react';

interface SocialViewProps {
  state: PlayerState;
  isOnline: boolean;
  onUpdateFriends: (patch: Partial<Pick<PlayerState, 'friends' | 'blockedIds' | 'privacy' | 'friendCompetitions'>>) => void;
  onEarnGems: (amount: number, reason: string) => void;
}

const OFFLINE_DIRECTORY: FriendUser[] = [
  {id: 'comm_mina', username: 'minavynl', displayName: 'Mina Sato', country: 'Japan', level: 12, biasName: 'Lamp', bestCardRarity: 'Legendary', gemsEarned: 410, roundsWon: 18, avatarColor: '#db2777', frameId: 'frame-sakura', bio: 'City pop LPs & late-night tea.', online: true},
  {id: 'comm_diego', username: 'diegobeats', displayName: 'Diego Morales', country: 'Colombia', level: 9, biasName: 'Natalia Lafourcade', bestCardRarity: 'Mythical', gemsEarned: 295, roundsWon: 11, avatarColor: '#d97706', frameId: 'frame-gold-vinyl', bio: 'Hunting acoustic & Latin folk sleeves.', online: true},
  {id: 'comm_amara', username: 'amara_grooves', displayName: 'Amara Okafor', country: 'Nigeria', level: 15, biasName: 'Tems', bestCardRarity: 'Legendary', gemsEarned: 530, roundsWon: 24, avatarColor: '#059669', frameId: 'frame-friday', bio: 'Afrobeats Friday Gala regular.', online: true},
  {id: 'comm_lucas', username: 'lucasspin', displayName: 'Lucas Lindholm', country: 'Sweden', level: 7, biasName: 'Robyn', bestCardRarity: 'Rare', gemsEarned: 180, roundsWon: 7, avatarColor: '#2563eb', frameId: 'frame-winter', bio: 'Nordic synth-pop & coffee.', online: false},
];

export const SocialView: React.FC<SocialViewProps> = ({
  state,
  isOnline,
  onUpdateFriends,
  onEarnGems,
}) => {
  const [subTab, setSubTab] = useState<'search' | 'requests' | 'friends' | 'privacy'>('search');
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<FriendUser[]>(OFFLINE_DIRECTORY);
  const [incoming, setIncoming] = useState<FriendRequest[]>([]);
  const [outgoing, setOutgoing] = useState<FriendRequest[]>([]);
  const [notice, setNotice] = useState<string | null>(null);

  const loadPlayers = async (q: string) => {
    if (!isOnline) {
      const low = q.trim().toLowerCase();
      setResults(
        OFFLINE_DIRECTORY.filter(
          (u) => !low || u.username.includes(low) || u.displayName.toLowerCase().includes(low) || u.country.toLowerCase().includes(low)
        )
      );
      return;
    }
    try {
      const res = await fetch(`/api/players/search?q=${encodeURIComponent(q)}&excludeId=${encodeURIComponent(state.account.id)}`);
      if (!res.ok) throw new Error();
      const data = (await res.json()) as {players: FriendUser[]};
      setResults(data.players);
    } catch {
      setResults(OFFLINE_DIRECTORY);
    }
  };

  const loadRequests = async () => {
    if (!isOnline) return;
    try {
      const res = await fetch(`/api/friends/requests?userId=${encodeURIComponent(state.account.id)}`);
      if (!res.ok) return;
      const data = (await res.json()) as {incoming: FriendRequest[]; outgoing: FriendRequest[]};
      setIncoming(data.incoming || []);
      setOutgoing(data.outgoing || []);
    } catch {
      // ignore offline
    }
  };

  useEffect(() => {
    loadPlayers('');
    loadRequests();
  }, [isOnline, state.account.id]);

  const sendRequest = async (target: FriendUser) => {
    if (state.blockedIds.includes(target.id)) {
      setNotice(`Unblock @${target.username} first to send a friend request.`);
      return;
    }
    if (state.friends.includes(target.id)) return;
    if (outgoing.some((r) => r.toId === target.id)) {
      setNotice('Request already pending acceptance.');
      return;
    }
    const localReq: FriendRequest = {
      id: uid('freq'),
      fromId: state.account.id,
      fromUsername: state.account.username,
      fromDisplayName: state.account.displayName,
      toId: target.id,
      toUsername: target.username,
      toDisplayName: target.displayName,
      status: 'pending',
      createdAt: new Date().toISOString(),
    };
    setOutgoing((prev) => [localReq, ...prev]);
    setNotice(`Friend request sent to @${target.username}. They will only be added after accepting.`);

    if (isOnline) {
      try {
        await fetch('/api/friends/request', {
          method: 'POST',
          headers: {'Content-Type': 'application/json'},
          body: JSON.stringify(localReq),
        });
        loadRequests();
      } catch {
        // kept locally
      }
    }
  };

  const simulateIncomingForTest = () => {
    const candidate = results.find((u) => !state.friends.includes(u.id) && !state.blockedIds.includes(u.id));
    if (!candidate) return;
    const req: FriendRequest = {
      id: uid('inc'),
      fromId: candidate.id,
      fromUsername: candidate.username,
      fromDisplayName: candidate.displayName,
      toId: state.account.id,
      toUsername: state.account.username,
      toDisplayName: state.account.displayName,
      status: 'pending',
      createdAt: new Date().toISOString(),
    };
    setIncoming((prev) => (prev.some((x) => x.fromId === candidate.id) ? prev : [req, ...prev]));
    setSubTab('requests');
    setNotice(`Incoming request from @${candidate.username} — Accept or Decline below.`);
  };

  const respondRequest = async (req: FriendRequest, action: 'accept' | 'decline' | 'cancel') => {
    if (action === 'accept') {
      if (!state.friends.includes(req.fromId)) {
        onUpdateFriends({friends: [...state.friends, req.fromId]});
      }
      setIncoming((prev) => prev.filter((x) => x.id !== req.id));
      setNotice(`Accepted @${req.fromUsername}! You are now friends.`);
    } else if (action === 'decline') {
      setIncoming((prev) => prev.filter((x) => x.id !== req.id));
      setNotice(`Declined request from @${req.fromUsername}.`);
    } else {
      setOutgoing((prev) => prev.filter((x) => x.id !== req.id));
      setNotice(`Canceled request to @${req.toUsername}.`);
    }
    if (isOnline) {
      fetch('/api/friends/respond', {
        method: 'POST',
        headers: {'Content-Type': 'application/json'},
        body: JSON.stringify({requestId: req.id, action}),
      }).catch(() => {});
    }
  };

  const toggleBlock = (user: FriendUser) => {
    const isBlocked = state.blockedIds.includes(user.id);
    if (isBlocked) {
      onUpdateFriends({blockedIds: state.blockedIds.filter((id) => id !== user.id)});
      setNotice(`Unblocked @${user.username}.`);
    } else {
      onUpdateFriends({
        blockedIds: [...state.blockedIds, user.id],
        friends: state.friends.filter((id) => id !== user.id),
      });
      setIncoming((prev) => prev.filter((r) => r.fromId !== user.id));
      setNotice(`Blocked @${user.username}.`);
    }
  };

  const launchFriendCompetition = (friend: FriendUser) => {
    const myScore = state.stats.roundsWon * 10 + state.bias.streakDays * 5;
    const friendScore = friend.roundsWon * 10;
    const comp: FriendCompetition = {
      id: uid('cmp'),
      friendId: friend.id,
      friendName: friend.displayName,
      mode: 'find-objects',
      myScore,
      friendScore,
      rewardGems: 25,
      status: myScore >= friendScore ? 'won' : 'active',
      createdAt: new Date().toISOString(),
    };
    onUpdateFriends({friendCompetitions: [comp, ...state.friendCompetitions]});
    if (comp.status === 'won') {
      onEarnGems(comp.rewardGems, `Friend Duel win vs ${friend.displayName}`);
      setNotice(`You beat ${friend.displayName} (${myScore} vs ${friendScore}) and earned +${comp.rewardGems} gems!`);
    } else {
      setNotice(`Competition started with ${friend.displayName}! Current score: ${myScore} vs ${friendScore}.`);
    }
  };

  const updatePrivacy = (patch: Partial<FriendPrivacy>) => {
    onUpdateFriends({privacy: {...state.privacy, ...patch}});
  };

  const acceptedFriends = results.filter((u) => state.friends.includes(u.id));

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="font-hand text-xl text-accent">Community &amp; Duels</p>
          <h1 className="text-3xl font-extrabold tracking-tight">Friends &amp; Competitions</h1>
          <p className="mt-1 text-sm text-[var(--text-secondary)]">
            Search for players and send friend requests. Nobody is added automatically — players become friends only after accepting.
          </p>
        </div>
        <button
          type="button"
          onClick={simulateIncomingForTest}
          className="rounded-lg border border-[var(--border-hairline)] px-3 py-1.5 text-xs font-medium hover:bg-[var(--bg-muted)]"
        >
          Receive Demo Request
        </button>
      </div>

      {notice && (
        <div className="surface-muted rounded-xl px-4 py-2.5 text-xs font-medium text-[var(--text-primary)]">
          {notice}
        </div>
      )}

      <div className="flex flex-wrap items-center gap-1 rounded-lg bg-[var(--bg-muted)] p-1 w-fit">
        {([
          ['search', 'Search Players'],
          ['requests', `Requests (${incoming.length + outgoing.length})`],
          ['friends', `My Friends (${state.friends.length})`],
          ['privacy', 'Privacy'],
        ] as const).map(([key, label]) => (
          <button
            key={key}
            type="button"
            onClick={() => setSubTab(key)}
            className={`rounded-md px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
              subTab === key ? 'bg-[var(--bg-surface)] text-[var(--text-primary)] shadow-sm' : 'text-[var(--text-secondary)]'
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {subTab === 'search' && (
        <div className="space-y-4">
          <div className="flex gap-2">
            <div className="relative flex-1">
              <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-[var(--text-muted)]" />
              <input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && loadPlayers(query)}
                placeholder="Search by username, name, country, or bias..."
                className="surface-card w-full rounded-lg py-2 pl-9 pr-3 text-sm"
              />
            </div>
            <button type="button" onClick={() => loadPlayers(query)} className="btn-accent rounded-lg px-4 py-2 text-xs font-semibold">
              Search
            </button>
          </div>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {results.map((u) => {
              const isFriend = state.friends.includes(u.id);
              const isBlocked = state.blockedIds.includes(u.id);
              const isPending = outgoing.some((r) => r.toId === u.id);
              return (
                <div key={u.id} className="surface-card flex items-start justify-between gap-4 rounded-xl p-4">
                  <div className="flex items-start gap-3">
                    <div
                      className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-full font-display text-sm font-bold text-white ${u.frameId}`}
                      style={{backgroundColor: u.avatarColor}}
                    >
                      {u.displayName.slice(0, 2).toUpperCase()}
                    </div>
                    <div>
                      <p className="text-sm font-bold">{u.displayName}</p>
                      <p className="text-xs text-[var(--text-muted)]">
                        @{u.username} · {u.country} · Lv. {u.level}
                      </p>
                      <p className="mt-1 text-xs text-[var(--text-secondary)]">
                        Bias: {u.biasName} · Best pull: {u.bestCardRarity}
                      </p>
                    </div>
                  </div>
                  <div className="flex flex-col items-end gap-1.5 shrink-0">
                    {isFriend ? (
                      <span className="flex items-center gap-1 text-xs font-semibold text-emerald-600 dark:text-emerald-400">
                        <UserCheck className="h-3.5 w-3.5" />
                        Friends
                      </span>
                    ) : isBlocked ? (
                      <button
                        type="button"
                        onClick={() => toggleBlock(u)}
                        className="rounded-lg border border-[var(--border-hairline)] px-2.5 py-1 text-xs"
                      >
                        Unblock
                      </button>
                    ) : isPending ? (
                      <span className="text-xs text-[var(--text-muted)]">Pending</span>
                    ) : (
                      <button
                        type="button"
                        onClick={() => sendRequest(u)}
                        className="btn-accent flex items-center gap-1 rounded-lg px-2.5 py-1 text-xs font-semibold"
                      >
                        <UserPlus className="h-3 w-3" />
                        Add
                      </button>
                    )}
                    {!isBlocked && (
                      <button
                        type="button"
                        onClick={() => toggleBlock(u)}
                        className="flex items-center gap-1 text-[11px] text-[var(--text-muted)] hover:text-red-600"
                      >
                        <Ban className="h-3 w-3" />
                        Block
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {subTab === 'requests' && (
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
          <div className="surface-card rounded-2xl p-5">
            <h2 className="mb-3 text-sm font-bold">Incoming Requests ({incoming.length})</h2>
            {incoming.length === 0 ? (
              <p className="text-xs text-[var(--text-muted)]">No pending incoming friend requests.</p>
            ) : (
              <div className="space-y-3">
                {incoming.map((req) => (
                  <div key={req.id} className="flex items-center justify-between gap-2 rounded-lg border border-[var(--border-hairline)] p-3">
                    <div>
                      <p className="text-sm font-semibold">{req.fromDisplayName}</p>
                      <p className="text-xs text-[var(--text-muted)]">@{req.fromUsername}</p>
                    </div>
                    <div className="flex gap-1.5">
                      <button
                        type="button"
                        onClick={() => respondRequest(req, 'accept')}
                        className="btn-accent flex items-center gap-1 rounded-md px-2.5 py-1 text-xs font-semibold"
                      >
                        <Check className="h-3 w-3" /> Accept
                      </button>
                      <button
                        type="button"
                        onClick={() => respondRequest(req, 'decline')}
                        className="flex items-center gap-1 rounded-md border border-[var(--border-hairline)] px-2.5 py-1 text-xs"
                      >
                        <X className="h-3 w-3" /> Decline
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="surface-card rounded-2xl p-5">
            <h2 className="mb-3 text-sm font-bold">Sent Requests ({outgoing.length})</h2>
            {outgoing.length === 0 ? (
              <p className="text-xs text-[var(--text-muted)]">No outgoing requests waiting for acceptance.</p>
            ) : (
              <div className="space-y-3">
                {outgoing.map((req) => (
                  <div key={req.id} className="flex items-center justify-between gap-2 rounded-lg border border-[var(--border-hairline)] p-3">
                    <div>
                      <p className="text-sm font-semibold">{req.toDisplayName}</p>
                      <p className="text-xs text-[var(--text-muted)]">@{req.toUsername} · Waiting for accept</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => respondRequest(req, 'cancel')}
                      className="rounded-md border border-[var(--border-hairline)] px-2.5 py-1 text-xs"
                    >
                      Cancel
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {subTab === 'friends' && (
        <div className="space-y-6">
          {acceptedFriends.length === 0 ? (
            <div className="surface-card rounded-2xl p-8 text-center text-sm text-[var(--text-secondary)]">
              No friends yet. Search for players and send a request — friends appear here only after they accept!
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              {acceptedFriends.map((f) => (
                <div key={f.id} className="surface-card flex items-center justify-between gap-4 rounded-xl p-4">
                  <div>
                    <p className="text-sm font-bold">{f.displayName}</p>
                    <p className="text-xs text-[var(--text-muted)]">
                      @{f.username} · {f.roundsWon} rounds won · Bias: {f.biasName}
                    </p>
                  </div>
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => launchFriendCompetition(f)}
                      className="btn-accent flex items-center gap-1 rounded-lg px-3 py-1.5 text-xs font-semibold"
                    >
                      <Swords className="h-3.5 w-3.5" />
                      Challenge
                    </button>
                    <button
                      type="button"
                      onClick={() => onUpdateFriends({friends: state.friends.filter((id) => id !== f.id)})}
                      className="rounded-lg border border-[var(--border-hairline)] px-2.5 py-1.5 text-xs"
                    >
                      Remove
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}

          {state.friendCompetitions.length > 0 && (
            <div className="surface-card rounded-2xl p-5">
              <h2 className="mb-3 text-sm font-bold">Friend Competitions</h2>
              <div className="divide-y divide-[var(--border-hairline)]">
                {state.friendCompetitions.map((c) => (
                  <div key={c.id} className="flex items-center justify-between py-2.5 text-xs">
                    <span>
                      vs <strong>{c.friendName}</strong> · Score {c.myScore} – {c.friendScore}
                    </span>
                    <span className="font-semibold uppercase text-accent">{c.status}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {subTab === 'privacy' && (
        <div className="surface-card max-w-xl space-y-4 rounded-2xl p-6">
          <h2 className="flex items-center gap-2 text-base font-bold">
            <Shield className="h-4 w-4 text-accent" />
            Privacy Settings
          </h2>
          <label className="block text-sm">
            <span className="mb-1 block text-xs text-[var(--text-muted)]">Profile visibility</span>
            <select
              value={state.privacy.profileVisibility}
              onChange={(e) => updatePrivacy({profileVisibility: e.target.value as FriendPrivacy['profileVisibility']})}
              className="surface-muted w-full rounded-lg px-3 py-2 text-sm"
            >
              <option value="everyone">Everyone</option>
              <option value="friends">Accepted friends only</option>
              <option value="private">Private</option>
            </select>
          </label>
          {([
            ['allowFriendRequests', 'Allow incoming friend requests'],
            ['showBias', 'Show my chosen bias on my profile'],
            ['showBestCard', 'Display my best-ever photocard'],
            ['showActivity', 'Share recent game wins with friends'],
          ] as const).map(([key, label]) => (
            <label key={key} className="flex items-center justify-between text-sm">
              <span>{label}</span>
              <input
                type="checkbox"
                checked={state.privacy[key]}
                onChange={(e) => updatePrivacy({[key]: e.target.checked})}
                className="h-4 w-4 accent-[var(--accent)]"
              />
            </label>
          ))}
        </div>
      )}
    </div>
  );
};
