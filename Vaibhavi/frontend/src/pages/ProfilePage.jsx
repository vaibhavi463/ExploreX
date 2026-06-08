import { useState, useRef } from 'react';
import { motion } from 'framer-motion';
import { FiUser, FiMail, FiFileText, FiUpload, FiSave, FiCamera } from 'react-icons/fi';
import { userApi } from '../api';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { getImageUrl } from '../utils/helpers';
import { Helmet } from 'react-helmet-async';
import toast from 'react-hot-toast';

const ProfilePage = () => {
  const { user, updateUser } = useAuth();
  const { isDark } = useTheme();
  const fileRef = useRef(null);

  const [form, setForm] = useState({ name: user?.name || '', bio: user?.bio || '' });
  const [avatar, setAvatar] = useState(null);
  const [avatarPreview, setAvatarPreview] = useState(user?.avatar ? getImageUrl(user.avatar) : '');
  const [loading, setLoading] = useState(false);

  const handleAvatarChange = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) { toast.error('Only images allowed.'); return; }
    setAvatar(file);
    setAvatarPreview(URL.createObjectURL(file));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.name.trim()) { toast.error('Name is required.'); return; }
    setLoading(true);
    try {
      const formData = new FormData();
      formData.append('name', form.name);
      formData.append('bio', form.bio);
      if (avatar) formData.append('avatar', avatar);

      const { data } = await userApi.updateProfile(formData);
      updateUser(data.user);
      toast.success('Profile updated successfully!');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to update profile.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <Helmet>
        <title>My Profile — ExploreX</title>
      </Helmet>

      <div className="pt-20 pb-16 min-h-screen" id="profile-page">
        <div className={`py-8 border-b ${isDark ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-100'} shadow-sm mb-8`}>
          <div className="container">
            <h1 className="text-3xl font-black mb-1">My Profile</h1>
            <p className={isDark ? 'text-slate-400' : 'text-slate-600'}>
              Manage your personal information and public profile.
            </p>
          </div>
        </div>

        <div className="container max-w-2xl">
          <motion.form
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            onSubmit={handleSubmit}
            className="space-y-6"
            id="profile-form"
          >
            {/* Avatar */}
            <div className="card p-8 text-center">
              <div className="relative inline-block mb-6">
                <div className="w-28 h-28 rounded-full overflow-hidden mx-auto ring-4 ring-blue-500">
                  {avatarPreview ? (
                    <img src={avatarPreview} alt="Avatar" className="w-full h-full object-cover" />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-white text-4xl font-black"
                      style={{ background: 'var(--g-brand)' }}>
                      {user?.name?.[0]?.toUpperCase()}
                    </div>
                  )}
                </div>
                <button type="button" onClick={() => fileRef.current?.click()} id="change-avatar-btn"
                  className="absolute bottom-0 right-0 w-9 h-9 rounded-full flex items-center justify-center text-white shadow-lg transition-transform hover:scale-110"
                  style={{ background: 'var(--g-brand)' }}>
                  <FiCamera size={15} />
                </button>
              </div>
              <input ref={fileRef} type="file" accept="image/*" onChange={handleAvatarChange} className="hidden" id="avatar-input" />
              <button type="button" onClick={() => fileRef.current?.click()} id="upload-avatar-btn"
                className="text-sm text-blue-600 font-semibold hover:underline flex items-center gap-1.5 mx-auto">
                <FiUpload size={14} /> Upload New Photo
              </button>
              <p className="text-xs text-slate-400 mt-1">PNG, JPG, WebP up to 5MB</p>
            </div>

            {/* Profile Fields */}
            <div className="card p-6 space-y-5">
              <h2 className="font-bold text-lg border-b pb-4 dark:border-slate-700">Personal Information</h2>

              {/* Name */}
              <div>
                <label htmlFor="profile-name" className="block text-sm font-semibold mb-2">Full Name</label>
                <div className="relative">
                  <FiUser className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
                  <input
                    id="profile-name"
                    type="text"
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                    placeholder="Your full name"
                    className="input-field pl-11"
                  />
                </div>
              </div>

              {/* Email (read-only) */}
              <div>
                <label className="block text-sm font-semibold mb-2">Email Address</label>
                <div className="relative">
                  <FiMail className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
                  <input
                    type="email"
                    value={user?.email || ''}
                    disabled
                    className="input-field pl-11 opacity-60 cursor-not-allowed"
                    id="profile-email"
                  />
                </div>
                <p className="text-xs text-slate-400 mt-1">Email cannot be changed.</p>
              </div>

              {/* Bio */}
              <div>
                <label htmlFor="profile-bio" className="block text-sm font-semibold mb-2">
                  Bio <span className="text-slate-400 font-normal">({form.bio.length}/500)</span>
                </label>
                <div className="relative">
                  <FiFileText className="absolute left-4 top-3.5 text-slate-400" size={16} />
                  <textarea
                    id="profile-bio"
                    value={form.bio}
                    onChange={(e) => { if (e.target.value.length <= 500) setForm({ ...form, bio: e.target.value }); }}
                    placeholder="Tell the world about your travel journey..."
                    rows={4}
                    className="input-field pl-11 resize-none"
                  />
                </div>
              </div>
            </div>

            {/* Account Info */}
            <div className="card p-6">
              <h2 className="font-bold text-lg border-b pb-4 dark:border-slate-700 mb-4">Account</h2>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-xs font-semibold text-slate-500 uppercase mb-1">Role</p>
                  <span className={`badge ${user?.role === 'admin' ? 'badge-accent' : 'badge-primary'}`}>
                    {user?.role}
                  </span>
                </div>
                <div>
                  <p className="text-xs font-semibold text-slate-500 uppercase mb-1">Member Since</p>
                  <p className="text-sm font-medium">
                    {user?.createdAt ? new Date(user.createdAt).getFullYear() : '—'}
                  </p>
                </div>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              id="save-profile-btn"
              className="btn-primary w-full justify-center py-4 text-base disabled:opacity-60"
            >
              {loading ? (
                <span className="flex items-center gap-2">
                  <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  Saving Changes...
                </span>
              ) : (
                <><FiSave size={18} /> Save Changes</>
              )}
            </button>
          </motion.form>
        </div>
      </div>
    </>
  );
};

export default ProfilePage;
