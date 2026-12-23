import { useEffect, useRef, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import toast from 'react-hot-toast';
import { ArrowLeft, Home, MessageSquare, Search, Send } from 'lucide-react';
import useAuth from '../../hooks/useAuth.js';
import useFetch from '../../hooks/useFetch.js';
import * as messageApi from '../../api/message.api.js';
import PageHeader from '../../components/common/PageHeader.jsx';
import Spinner from '../../components/common/Spinner.jsx';
import EmptyState, { ErrorState } from '../../components/common/EmptyState.jsx';
import { formatPriceShort, timeAgo } from '../../utils/format.js';
import { socket } from '../../socket.js';

// ---------- small helpers ----------

// Round badge with the person's initials
function Avatar({ name = 'User' }) {
  const initials = name.trim().split(/\s+/).slice(0, 2).map((w) => w[0]).join('').toUpperCase();
  return (
    <span aria-hidden className="grid size-11 shrink-0 place-items-center rounded-full bg-brand text-sm font-bold text-marigold">
      {initials}
    </span>
  );
}

const clock = (d) => new Date(d).toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' });

// "Today", "Yesterday" or "20 Dec 2026"
const dayLabel = (d) => {
  const day = new Date(d).toDateString();
  if (day === new Date().toDateString()) return 'Today';
  if (day === new Date(Date.now() - 86400000).toDateString()) return 'Yesterday';
  return new Date(d).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
};

// ---------- top bar of an open chat ----------

function ChatHeader({ conversation }) {
  const { user } = useAuth();
  const other = conversation?.participants.find((p) => p._id !== user._id);
  const listing = conversation?.listing;
  const image = listing?.images?.[0]?.url;

  return (
    <div className="flex items-center gap-3 border-b border-line px-4 py-3">
      <Link to="/dashboard/messages" aria-label="Back to conversations" className="md:hidden">
        <ArrowLeft className="size-5" />
      </Link>
      <Avatar name={other?.name} />
      <p className="min-w-0 flex-1 truncate font-bold">{other?.name || 'User'}</p>
      {listing && (
        <Link to={`/listings/${listing._id}`} className="flex max-w-[55%] items-center gap-2 rounded-lg border border-line p-1.5 pr-3 hover:border-marigold">
          {image ? (
            <img src={image} alt="" className="size-10 shrink-0 rounded-md object-cover" />
          ) : (
            <span className="grid size-10 shrink-0 place-items-center rounded-md bg-brand-soft">
              <Home className="size-5" aria-hidden />
            </span>
          )}
          <span className="min-w-0">
            <span className="block truncate text-sm font-semibold">{listing.title}</span>
            {listing.price != null && (
              <span className="block truncate text-xs text-gold-text">
                {formatPriceShort(listing.price)} · for {listing.listingType}
              </span>
            )}
          </span>
        </Link>
      )}
    </div>
  );
}

// ---------- messages + typing box ----------

function Thread({ id }) {
  const { user } = useAuth();
  const { data, loading, error, reload } = useFetch(() => messageApi.messages(id, { limit: 50 }), [id]);
  const [text, setText] = useState('');
  const [busy, setBusy] = useState(false);
  const scroller = useRef(null);

  // reload this chat when the server says a new message arrived
  useEffect(() => {
    const onNewMessage = ({ conversationId }) => {
      if (conversationId === id) reload();
    };
    socket.on('message:new', onNewMessage);
    socket.on('connect', reload); // after a reconnect, fetch anything we missed
    return () => {
      socket.off('message:new', onNewMessage);
      socket.off('connect', reload);
    };
  }, [id, reload]);

  // scroll only the chat box (not the whole page) to the newest message
  useEffect(() => {
    const box = scroller.current;
    if (box) box.scrollTop = box.scrollHeight;
  }, [data]);

  const send = async (e) => {
    e.preventDefault();
    if (!text.trim() || busy) return;
    setBusy(true);
    try {
      await messageApi.send(id, text.trim());
      setText('');
      reload();
    } catch (err) {
      toast.error(err.message);
    } finally {
      setBusy(false);
    }
  };

  if (loading && !data) return <div className="grid flex-1 place-items-center"><Spinner /></div>;
  if (error) return <div className="p-4"><ErrorState message={error} onRetry={reload} /></div>;

  return (
    <>
      <div ref={scroller} className="min-h-0 flex-1 space-y-1.5 overflow-y-auto bg-paper p-4" aria-live="polite">
        {data.messages.map((m, i) => {
          const mine = m.sender === user._id;
          const newDay = i === 0 || dayLabel(m.createdAt) !== dayLabel(data.messages[i - 1].createdAt);
          return (
            <div key={m._id}>
              {newDay && <p className="my-3 text-center text-xs font-semibold text-muted">{dayLabel(m.createdAt)}</p>}
              <div className={`flex ${mine ? 'justify-end' : 'justify-start'}`}>
                <div className={`max-w-[75%] rounded-2xl px-4 py-2 shadow-sm ${mine ? 'rounded-br-sm bg-brand text-white' : 'rounded-bl-sm border border-line bg-white'}`}>
                  <p className="whitespace-pre-wrap wrap-break-word">{m.content}</p>
                  <p className={`mt-0.5 text-right text-[11px] ${mine ? 'text-white/60' : 'text-muted'}`}>{clock(m.createdAt)}</p>
                </div>
              </div>
            </div>
          );
        })}
      </div>
      <form onSubmit={send} className="flex items-end gap-2 border-t border-line p-3">
        <textarea
          rows={1}
          value={text}
          onChange={(e) => setText(e.target.value)}
          onKeyDown={(e) => {
            // Enter sends, Shift+Enter makes a new line
            if (e.key === 'Enter' && !e.shiftKey && !e.nativeEvent.isComposing) send(e);
          }}
          maxLength={2000}
          placeholder="Write a message"
          aria-label="Message"
          className="field-sizing-content max-h-32 flex-1 resize-none rounded-3xl border border-line bg-paper px-4 py-2.5 focus:border-marigold focus:bg-white focus-visible:outline-none"
        />
        <button
          type="submit"
          disabled={busy || !text.trim()}
          aria-label="Send"
          className="grid size-11 shrink-0 place-items-center rounded-full bg-marigold text-brand transition hover:brightness-95 disabled:opacity-40"
        >
          <Send className="size-5" aria-hidden />
        </button>
      </form>
    </>
  );
}

// ---------- the page ----------

export default function Messages() {
  const { id } = useParams();
  const { user } = useAuth();
  const { data, loading, error, reload } = useFetch(() => messageApi.conversations(), [id]);
  const [search, setSearch] = useState('');

  // keep the list on the left up to date too
  useEffect(() => {
    socket.on('message:new', reload);
    socket.on('connect', reload);
    return () => {
      socket.off('message:new', reload);
      socket.off('connect', reload);
    };
  }, [reload]);

  const conversations = data?.conversations ?? [];
  const otherPerson = (c) => c.participants.find((p) => p._id !== user._id);
  const shown = conversations.filter((c) =>
    `${otherPerson(c)?.name} ${c.listing?.title}`.toLowerCase().includes(search.trim().toLowerCase())
  );
  const active = conversations.find((c) => c._id === id);

  return (
    <div>
      <PageHeader title="Messages" />
      {loading && !data && <Spinner />}
      {error && <ErrorState message={error} onRetry={reload} />}
      {data && conversations.length === 0 && (
        <EmptyState title="No conversations yet" text="Open a property and use Message to start talking to the owner." actionLabel="Browse properties" actionTo="/listings" />
      )}
      {conversations.length > 0 && (
        <div className="flex h-[70vh] min-h-105 overflow-hidden rounded-2xl border border-line bg-white shadow-sm">
          {/* left: conversation list */}
          <aside className={`w-full flex-col border-line md:flex md:w-72 md:shrink-0 md:border-r ${id ? 'hidden' : 'flex'}`}>
            <label className="m-3 flex items-center gap-2 rounded-full border border-line bg-paper px-3 py-2 focus-within:border-marigold">
              <Search className="size-4 text-muted" aria-hidden />
              <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search chats" aria-label="Search chats" className="w-full bg-transparent text-sm focus-visible:outline-none" />
            </label>
            <ul className="min-h-0 flex-1 overflow-y-auto">
              {shown.map((c) => (
                <li key={c._id}>
                  <Link
                    to={`/dashboard/messages/${c._id}`}
                    className={`flex gap-3 border-l-4 px-3 py-3 transition-colors ${c._id === id ? 'border-marigold bg-marigold-soft' : 'border-transparent hover:bg-paper'}`}
                  >
                    <Avatar name={otherPerson(c)?.name} />
                    <div className="min-w-0 flex-1">
                      <p className="truncate font-bold">{otherPerson(c)?.name || 'User'}</p>
                      <p className="truncate text-xs font-semibold text-gold-text">{c.listing?.title}</p>
                      <p className="truncate text-sm text-muted">{c.lastMessage}</p>
                      <p className="text-[11px] text-muted">{timeAgo(c.lastMessageAt)}</p>
                    </div>
                  </Link>
                </li>
              ))}
              {shown.length === 0 && <li className="px-4 py-6 text-center text-sm text-muted">No chats found</li>}
            </ul>
          </aside>

          {/* right: open chat */}
          <section className={`min-w-0 flex-1 flex-col md:flex ${id ? 'flex' : 'hidden'}`}>
            {id ? (
              <>
                <ChatHeader conversation={active} />
                <Thread key={id} id={id} />
              </>
            ) : (
              <div className="grid flex-1 place-items-center bg-paper p-8 text-center text-muted">
                <div>
                  <MessageSquare className="mx-auto mb-3 size-12 text-marigold" aria-hidden />
                  <p className="font-semibold text-ink">Your messages</p>
                  <p className="text-sm">Choose a conversation to read it.</p>
                </div>
              </div>
            )}
          </section>
        </div>
      )}
    </div>
  );
}