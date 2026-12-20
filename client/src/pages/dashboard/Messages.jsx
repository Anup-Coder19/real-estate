import { useEffect, useRef, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import toast from 'react-hot-toast';
import { Send } from 'lucide-react';
import useAuth from '../../hooks/useAuth.js';
import useFetch from '../../hooks/useFetch.js';
import * as messageApi from '../../api/message.api.js';
import PageHeader from '../../components/common/PageHeader.jsx';
import Button from '../../components/common/Button.jsx';
import Spinner from '../../components/common/Spinner.jsx';
import EmptyState, { ErrorState } from '../../components/common/EmptyState.jsx';
import { timeAgo } from '../../utils/format.js';

function Thread({ id }) {
  const { user } = useAuth();
  const { data, loading, error, reload } = useFetch(() => messageApi.messages(id, { limit: 50 }), [id]);
  const [text, setText] = useState('');
  const [busy, setBusy] = useState(false);
  const bottom = useRef(null);

  // simple polling so new replies appear without a refresh (a real-time upgrade would use Socket.io)
  useEffect(() => {
    const t = setInterval(reload, 15000);
    return () => clearInterval(t);
  }, [reload]);
  useEffect(() =>{ bottom.current?.scrollIntoView({ block: 'end' }); }, [data]);

  const send = async (e) => {
    e.preventDefault();
    if (!text.trim()) return;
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

  if (loading && !data) return <Spinner />;
  if (error) return <ErrorState message={error} onRetry={reload} />;

  return (
    <div className="flex h-[60vh] flex-col rounded-lg border border-line bg-white">
      <div className="flex-1 space-y-2 overflow-y-auto p-4" aria-live="polite">
        {data.messages.map((m) => {
          const mine = m.sender === user._id;
          return (
            <div key={m._id} className={`flex ${mine ? 'justify-end' : 'justify-start'}`}>
              <div className={`max-w-[80%] rounded-lg px-3 py-2 ${mine ? 'bg-brand text-white' : 'bg-paper'}`}>
                <p className="whitespace-pre-wrap wrap-break-word">{m.content}</p>
                <p className={`mt-0.5 text-xs ${mine ? 'text-white/70' : 'text-muted'}`}>{timeAgo(m.createdAt)}</p>
              </div>
            </div>
          );
        })}
        <div ref={bottom} />
      </div>
      <form onSubmit={send} className="flex gap-2 border-t border-line p-3">
        <input
          value={text}
          onChange={(e) => setText(e.target.value)}
          maxLength={2000}
          placeholder="Write a message"
          aria-label="Message"
          className="flex-1 rounded-md border border-line px-3 py-2 focus:border-brand focus:outline-none"
        />
        <Button type="submit" loading={busy} aria-label="Send"><Send className="size-4" /></Button>
      </form>
    </div>
  );
}

export default function Messages() {
  const { id } = useParams();
  const { user } = useAuth();
  const { data, loading, error, reload } = useFetch(() => messageApi.conversations(), [id]);

  return (
    <div>
      <PageHeader title="Messages" />
      {loading && !data && <Spinner />}
      {error && <ErrorState message={error} onRetry={reload} />}
      {data && data.conversations.length === 0 && (
        <EmptyState title="No conversations yet" text="Open a property and use Message to start talking to the owner." actionLabel="Browse properties" actionTo="/listings" />
      )}
      {data && data.conversations.length > 0 && (
        <div className="grid gap-4 md:grid-cols-[280px_1fr]">
          <ul className={`space-y-2 ${id ? 'hidden md:block' : ''}`}>
            {data.conversations.map((c) => {
              const other = c.participants.find((p) => p._id !== user._id);
              return (
                <li key={c._id}>
                  <Link
                    to={`/dashboard/messages/${c._id}`}
                    className={`block rounded-lg border p-3 ${c._id === id ? 'border-brand bg-brand-soft' : 'border-line bg-white hover:border-brand'}`}
                  >
                    <p className="font-semibold">{other?.name || 'User'}</p>
                    <p className="truncate text-sm text-muted">{c.listing?.title}</p>
                    <p className="mt-1 truncate text-sm">{c.lastMessage}</p>
                    <p className="text-xs text-muted">{timeAgo(c.lastMessageAt)}</p>
                  </Link>
                </li>
              );
            })}
          </ul>
          <div className={id ? '' : 'hidden md:block'}>
            {id ? (
              <>
                <Link to="/dashboard/messages" className="mb-2 inline-block text-sm font-semibold text-brand md:hidden">Back to conversations</Link>
                <Thread key={id} id={id} />
              </>
            ) : (
              <p className="rounded-lg border border-dashed border-line bg-white p-10 text-center text-muted">Choose a conversation to read it.</p>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
