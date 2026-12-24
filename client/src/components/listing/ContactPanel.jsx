import { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import toast from 'react-hot-toast';
import { Flag, Phone } from 'lucide-react';
import useAuth from '../../hooks/useAuth.js';
import Button from '../common/Button.jsx';
import { Input, Select, Textarea } from '../common/Field.jsx';
import * as messageApi from '../../api/message.api.js';
import * as visitApi from '../../api/visit.api.js';
import * as contactApi from '../../api/contact.api.js';
import * as reportApi from '../../api/report.api.js';

const TABS = [
  { id: 'message', label: 'Message' },
  { id: 'visit', label: 'Book a visit' },
  { id: 'call', label: 'Call me back' },
];
const REPORT_REASONS = [
  { value: 'fake_listing', label: 'Fake listing' },
  { value: 'wrong_price', label: 'Wrong price' },
  { value: 'wrong_contact', label: 'Wrong contact details' },
  { value: 'already_sold', label: 'Already sold or rented' },
  { value: 'inappropriate', label: 'Inappropriate content' },
  { value: 'other', label: 'Other' },
];

export default function ContactPanel({ listing }) {
  const { user } = useAuth();
  const location = useLocation();
  const [tab, setTab] = useState('message');
  const [busy, setBusy] = useState(false);
  const [text, setText] = useState('');
  const [visit, setVisit] = useState({ preferredDate: '', preferredTime: '', note: '' });
  const [call, setCall] = useState({ name: user?.name || '', phone: user?.phone || '', email: user?.email || '', message: '' });
  const [report, setReport] = useState(null); // null = closed

  const owner = listing.owner;

  if (!user) {
    return (
      <div className="rounded-lg border border-line bg-white p-5">
        <h2 className="text-lg font-bold">Interested in this property?</h2>
        <p className="mt-1 text-muted">Log in to message the owner, book a visit and see their phone number.</p>
        <Button to="/login" state={{ from: location }} className="mt-4 w-full">Log in to contact</Button>
        <p className="mt-3 text-center text-sm text-muted">
          New here? <Link to="/register" className="font-semibold text-brand">Create an account</Link>
        </p>
      </div>
    );
  }

  if (owner?._id === user._id) {
    return <div className="rounded-lg border border-line bg-white p-5 text-muted">This is your listing.</div>;
  }

  const run = async (fn, success, after) => {
    setBusy(true);
    try {
      await fn();
      toast.success(success);
      after?.();
    } catch (err) {
      toast.error(err.errors?.[0]?.message || err.message);
    } finally {
      setBusy(false);
    }
  };

  const sendMessage = (e) => {
    e.preventDefault();
    run(() => messageApi.start(listing._id, text), 'Message sent', () => setText(''));
  };
  const bookVisit = (e) => {
    e.preventDefault();
    run(() => visitApi.request({ listingId: listing._id, ...visit }), 'Visit requested', () => setVisit({ preferredDate: '', preferredTime: '', note: '' }));
  };
  const requestCall = (e) => {
    e.preventDefault();
    run(() => contactApi.create({ listingId: listing._id, type: 'call_back', ...call }), 'Request sent. The owner will call you.');
  };
  const sendReport = (e) => {
    e.preventDefault();
    run(() => reportApi.create({ listingId: listing._id, ...report }), 'Thanks. Our team will review this listing.', () => setReport(null));
  };

  return (
    <div className="rounded-lg border border-line bg-white p-5">
      <div className="mb-4">
        <p className="font-semibold">{owner?.name}</p>
        <p className="text-sm capitalize text-muted">{owner?.role}</p>
        {owner?.phone && (
          <a href={`tel:${owner.phone}`} className="mt-2 inline-flex items-center gap-2 font-semibold text-brand">
            <Phone className="size-4" aria-hidden /> {owner.phone}
          </a>
        )}
      </div>

      <div role="tablist" className="mb-4 flex gap-1 rounded-md bg-paper p-1">
        {TABS.map((t) => (
          <button
            key={t.id}
            role="tab"
            aria-selected={tab === t.id}
            onClick={() => setTab(t.id)}
            className={`flex-1 rounded px-2 py-1.5 text-sm font-semibold ${tab === t.id ? 'bg-white text-brand shadow-sm' : 'text-muted'}`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {tab === 'message' && (
        <form onSubmit={sendMessage} className="space-y-3">
          <Textarea label="Your message" required rows={4} value={text} onChange={(e) => setText(e.target.value)} placeholder="Hello, is this still available?" />
          <Button type="submit" loading={busy} className="w-full">Send message</Button>
        </form>
      )}

      {tab === 'visit' && (
        <form onSubmit={bookVisit} className="space-y-3">
          <Input label="Preferred date" type="date" required min={new Date().toISOString().slice(0, 10)} value={visit.preferredDate} onChange={(e) => setVisit({ ...visit, preferredDate: e.target.value })} />
          <Select label="Preferred time" options={['Morning', 'Afternoon', 'Evening']} placeholder="Any time" value={visit.preferredTime} onChange={(e) => setVisit({ ...visit, preferredTime: e.target.value })} />
          <Textarea label="Note (optional)" rows={2} value={visit.note} onChange={(e) => setVisit({ ...visit, note: e.target.value })} />
          <Button type="submit" loading={busy} className="w-full">Request visit</Button>
        </form>
      )}

      {tab === 'call' && (
        <form onSubmit={requestCall} className="space-y-3">
          <Input label="Your name" required value={call.name} onChange={(e) => setCall({ ...call, name: e.target.value })} />
          <Input label="Phone number" required type="tel" value={call.phone} onChange={(e) => setCall({ ...call, phone: e.target.value })} />
          <Textarea label="Message (optional)" rows={2} value={call.message} onChange={(e) => setCall({ ...call, message: e.target.value })} />
          <Button type="submit" loading={busy} className="w-full">Ask for a call back</Button>
        </form>
      )}

      <div className="mt-5 border-t border-line pt-3">
        {report ? (
          <form onSubmit={sendReport} className="space-y-3">
            <Select label="What is wrong with this listing?" required options={REPORT_REASONS} placeholder="Choose a reason" value={report.reason} onChange={(e) => setReport({ ...report, reason: e.target.value })} />
            <Textarea label="Details (optional)" rows={2} value={report.description} onChange={(e) => setReport({ ...report, description: e.target.value })} />
            <div className="flex gap-2">
              <Button type="submit" variant="danger" size="sm" loading={busy}>Report listing</Button>
              <Button type="button" variant="ghost" size="sm" onClick={() => setReport(null)}>Cancel</Button>
            </div>
          </form>
        ) : (
                    <button
            type="button"
            className="inline-flex w-full items-center justify-center gap-2 rounded-md border border-red-600 px-4 py-2.5 text-sm font-semibold text-red-600 transition-colors hover:bg-red-600 hover:text-white"
            onClick={() => setReport({ reason: '', description: '' })}
          >
            <Flag className="size-4" aria-hidden /> Report this listing
          </button>
        )}
      </div>
    </div>
  );
}
