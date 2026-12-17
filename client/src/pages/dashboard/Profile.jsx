import { useState } from 'react';
import toast from 'react-hot-toast';
import useAuth from '../../hooks/useAuth.js';
import * as userApi from '../../api/user.api.js';
import PageHeader from '../../components/common/PageHeader.jsx';
import Button from '../../components/common/Button.jsx';
import { Input } from '../../components/common/Field.jsx';

export default function Profile() {
  const { user, setUser } = useAuth();
  const [profile, setProfile] = useState({ name: user.name, phone: user.phone || '' });
  const [passwords, setPasswords] = useState({ currentPassword: '', newPassword: '' });
  const [busy, setBusy] = useState('');

  const saveProfile = async (e) => {
    e.preventDefault();
    setBusy('profile');
    try {
      const body = { name: profile.name };
      if (profile.phone) body.phone = profile.phone;
      const res = await userApi.updateProfile(body);
      setUser(res.data.user);
      toast.success('Profile saved');
    } catch (err) {
      toast.error(err.errors?.[0]?.message || err.message);
    } finally {
      setBusy('');
    }
  };

  const savePassword = async (e) => {
    e.preventDefault();
    setBusy('password');
    try {
      await userApi.changePassword(passwords);
      setPasswords({ currentPassword: '', newPassword: '' });
      toast.success('Password changed');
    } catch (err) {
      toast.error(err.errors?.[0]?.message || err.message);
    } finally {
      setBusy('');
    }
  };

  return (
    <div className="max-w-xl">
      <PageHeader title="Profile" subtitle={`${user.email}, signed up as ${user.role}`} />
      <form onSubmit={saveProfile} className="space-y-4 rounded-lg border border-line bg-white p-5">
        <Input label="Full name" required value={profile.name} onChange={(e) => setProfile({ ...profile, name: e.target.value })} />
        <Input label="Phone" type="tel" value={profile.phone} onChange={(e) => setProfile({ ...profile, phone: e.target.value })} hint="Logged-in visitors see this on your listings" />
        <Button type="submit" loading={busy === 'profile'}>Save changes</Button>
      </form>

      <form onSubmit={savePassword} className="mt-6 space-y-4 rounded-lg border border-line bg-white p-5">
        <h2 className="text-lg font-bold">Change password</h2>
        <Input label="Current password" type="password" required autoComplete="current-password" value={passwords.currentPassword} onChange={(e) => setPasswords({ ...passwords, currentPassword: e.target.value })} />
        <Input label="New password" type="password" required minLength={8} autoComplete="new-password" value={passwords.newPassword} onChange={(e) => setPasswords({ ...passwords, newPassword: e.target.value })} hint="At least 8 characters" />
        <Button type="submit" loading={busy === 'password'}>Change password</Button>
      </form>
    </div>
  );
}
