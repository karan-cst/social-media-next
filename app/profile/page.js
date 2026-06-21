'use client';

import React, { useEffect, useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useRouter } from 'next/navigation';
import LoadingSpinner from '../../components/LoadingSpinner';
import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import { profileUpdateSchema, changePasswordSchema } from '../../validations/yupSchemas';
import { User, Shield, Camera, KeyRound, Calendar, FileText, Loader2 } from 'lucide-react';
import api from '../../services/api';
import toast from 'react-hot-toast';

const ProfilePage = () => {
  const { user, loading, updateProfile, changePassword } = useAuth();
  const router = useRouter();
  
  const [activeTab, setActiveTab] = useState('view'); // 'view' | 'edit' | 'password'
  const [profileImageFile, setProfileImageFile] = useState(null);
  const [imagePreview, setImagePreview] = useState(null);
  const [isSavingProfile, setIsSavingProfile] = useState(false);
  const [isSavingPassword, setIsSavingPassword] = useState(false);
  const [extendedProfile, setExtendedProfile] = useState(null);
  const [isLoadingProfile, setIsLoadingProfile] = useState(true);

  // Fetch full details including posts count from backend
  const fetchExtendedProfile = async () => {
    try {
      const res = await api.get('/users/profile');
      if (res.data && res.data.user) {
        setExtendedProfile(res.data.user);
      }
    } catch (err) {
      toast.error('Failed to load profile details');
    } finally {
      setIsLoadingProfile(false);
    }
  };

  useEffect(() => {
    if (!loading && !user) {
      router.push('/login');
    } else if (user) {
      fetchExtendedProfile();
    }
  }, [user, loading, router]);

  // Form Hooks
  const {
    register: registerProfile,
    handleSubmit: handleProfileSubmit,
    setValue: setProfileValue,
    formState: { errors: profileErrors },
  } = useForm({
    resolver: yupResolver(profileUpdateSchema),
  });

  const {
    register: registerPassword,
    handleSubmit: handlePasswordSubmit,
    reset: resetPasswordForm,
    formState: { errors: passwordErrors },
  } = useForm({
    resolver: yupResolver(changePasswordSchema),
  });

  // Prefill Edit Form when extendedProfile is loaded
  useEffect(() => {
    if (extendedProfile) {
      setProfileValue('fullName', extendedProfile.fullName);
      setProfileValue('username', extendedProfile.username);
      setProfileValue('bio', extendedProfile.bio || '');
    }
  }, [extendedProfile, setProfileValue]);

  if (loading || (!user && !loading) || (isLoadingProfile && !extendedProfile)) {
    return <LoadingSpinner fullPage />;
  }

  const profileData = extendedProfile || user;

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setProfileImageFile(file);
      setImagePreview(URL.createObjectURL(file));
    }
  };

  const onProfileFormSubmit = async (data) => {
    setIsSavingProfile(true);
    const formData = new FormData();
    formData.append('fullName', data.fullName);
    formData.append('username', data.username);
    formData.append('bio', data.bio);
    if (profileImageFile) {
      formData.append('profileImage', profileImageFile);
    }

    const res = await updateProfile(formData);
    if (res && res.success) {
      // Reload profile
      await fetchExtendedProfile();
      setActiveTab('view');
      setProfileImageFile(null);
      setImagePreview(null);
    }
    setIsSavingProfile(false);
  };

  const onPasswordFormSubmit = async (data) => {
    setIsSavingPassword(true);
    const res = await changePassword(data.currentPassword, data.newPassword);
    if (res && res.success) {
      resetPasswordForm();
      setActiveTab('view');
    }
    setIsSavingPassword(false);
  };

  const getImageUrl = (imgPath) => {
    if (!imgPath) return null;
    if (imgPath.startsWith('http')) return imgPath;
    return `http://localhost:5000${imgPath}`;
  };

  const formatDate = (dateStr) => {
    const options = { year: 'numeric', month: 'long', day: 'numeric' };
    return new Date(dateStr).toLocaleDateString(undefined, options);
  };

  return (
    <div className="max-w-4xl mx-auto px-4 py-8 sm:px-6 lg:px-8 w-full">
      <div className="bg-slate-900 border border-slate-800 rounded-2xl shadow-xl overflow-hidden mb-8">
        {/* Banner area */}
        <div className="h-32 bg-gradient-to-r from-violet-850 via-indigo-900 to-indigo-850 relative"></div>

        {/* Profile Card Header */}
        <div className="px-6 pb-6 relative flex flex-col md:flex-row items-center md:items-end -mt-16 space-y-4 md:space-y-0 md:space-x-6">
          <div className="relative group">
            {imagePreview ? (
              <img
                src={imagePreview}
                alt="Preview"
                className="w-28 h-28 rounded-full object-cover border-4 border-slate-900 shadow-xl bg-slate-950"
              />
            ) : profileData.profileImage ? (
              <img
                src={getImageUrl(profileData.profileImage)}
                alt={profileData.fullName}
                className="w-28 h-28 rounded-full object-cover border-4 border-slate-900 shadow-xl bg-slate-950"
              />
            ) : (
              <div className="w-28 h-28 rounded-full bg-gradient-to-tr from-violet-600 to-indigo-600 flex items-center justify-center text-white text-3xl font-extrabold border-4 border-slate-900 shadow-xl">
                {profileData.fullName.charAt(0).toUpperCase()}
              </div>
            )}
            {activeTab === 'edit' && (
              <label className="absolute inset-0 bg-black/50 hover:bg-black/60 rounded-full flex items-center justify-center cursor-pointer opacity-0 group-hover:opacity-100 transition-opacity duration-200">
                <Camera className="w-6 h-6 text-white" />
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleImageChange}
                  className="hidden"
                />
              </label>
            )}
          </div>

          <div className="text-center md:text-left flex-1">
            <h1 className="text-2xl font-bold text-white leading-7">{profileData.fullName}</h1>
            <p className="text-slate-400 text-sm mt-0.5">@{profileData.username}</p>
            {profileData.bio && (
              <p className="text-slate-300 text-sm mt-2 max-w-xl">{profileData.bio}</p>
            )}
          </div>

          {/* Post Metrics Badge */}
          <div className="flex items-center space-x-2 bg-slate-950/60 border border-slate-850 px-4 py-2 rounded-xl text-slate-300 text-xs">
            <FileText className="w-4 h-4 text-indigo-400" />
            <span>Posts Count:</span>
            <span className="font-bold text-white text-sm">{profileData.totalPostsCount || 0}</span>
          </div>
        </div>

        {/* Tab Controls */}
        <div className="border-t border-slate-850 flex bg-slate-900/60">
          <button
            onClick={() => setActiveTab('view')}
            className={`flex-1 py-3.5 text-center text-sm font-semibold flex items-center justify-center space-x-2 border-b-2 transition-colors ${
              activeTab === 'view'
                ? 'border-violet-500 text-white bg-slate-850/30'
                : 'border-transparent text-slate-450 hover:text-slate-200'
            }`}
          >
            <User className="w-4 h-4" />
            <span>Profile details</span>
          </button>
          <button
            onClick={() => setActiveTab('edit')}
            className={`flex-1 py-3.5 text-center text-sm font-semibold flex items-center justify-center space-x-2 border-b-2 transition-colors ${
              activeTab === 'edit'
                ? 'border-violet-500 text-white bg-slate-850/30'
                : 'border-transparent text-slate-450 hover:text-slate-200'
            }`}
          >
            <Camera className="w-4 h-4" />
            <span>Edit Profile</span>
          </button>
          <button
            onClick={() => setActiveTab('password')}
            className={`flex-1 py-3.5 text-center text-sm font-semibold flex items-center justify-center space-x-2 border-b-2 transition-colors ${
              activeTab === 'password'
                ? 'border-violet-500 text-white bg-slate-850/30'
                : 'border-transparent text-slate-450 hover:text-slate-200'
            }`}
          >
            <KeyRound className="w-4 h-4" />
            <span>Change Password</span>
          </button>
        </div>
      </div>

      {/* Tab Panels */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-lg">
        {/* 1. View Panel */}
        {activeTab === 'view' && (
          <div className="space-y-6">
            <h2 className="text-lg font-bold text-white mb-4 flex items-center space-x-2">
              <User className="text-violet-400 w-5 h-5" />
              <span>Personal Information</span>
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <p className="text-xs text-slate-500 uppercase tracking-wider mb-1">Full Name</p>
                <p className="text-sm text-slate-250 font-semibold">{profileData.fullName}</p>
              </div>
              <div>
                <p className="text-xs text-slate-500 uppercase tracking-wider mb-1">Username</p>
                <p className="text-sm text-indigo-400 font-semibold">@{profileData.username}</p>
              </div>
              <div>
                <p className="text-xs text-slate-500 uppercase tracking-wider mb-1">Email Address</p>
                <p className="text-sm text-slate-250 font-semibold">{profileData.email}</p>
              </div>
              <div className="flex items-center space-x-2">
                <div>
                  <p className="text-xs text-slate-500 uppercase tracking-wider mb-1">Member Since</p>
                  <p className="text-sm text-slate-250 font-semibold flex items-center space-x-1.5">
                    <Calendar className="w-4 h-4 text-violet-400" />
                    <span>{formatDate(profileData.createdAt)}</span>
                  </p>
                </div>
              </div>
            </div>
            <div className="pt-4">
              <p className="text-xs text-slate-500 uppercase tracking-wider mb-1">Biography</p>
              <p className="text-sm text-slate-300 leading-relaxed bg-slate-950 p-4 rounded-xl border border-slate-850">
                {profileData.bio || "No biography provided. Tell us something about yourself!"}
              </p>
            </div>
          </div>
        )}

        {/* 2. Edit Profile Panel */}
        {activeTab === 'edit' && (
          <form onSubmit={handleProfileSubmit(onProfileFormSubmit)} className="space-y-5">
            <h2 className="text-lg font-bold text-white mb-4 flex items-center space-x-2">
              <Camera className="text-violet-400 w-5 h-5" />
              <span>Modify Details</span>
            </h2>

            {/* Full Name */}
            <div>
              <label className="block text-xs font-semibold text-slate-450 uppercase tracking-wider mb-1.5">
                Full Name
              </label>
              <input
                type="text"
                {...registerProfile('fullName')}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl py-2.5 px-4 text-slate-200 text-sm focus:outline-none focus:ring-1 focus:ring-violet-500 focus:border-violet-500"
              />
              {profileErrors.fullName && (
                <p className="mt-1 text-xs text-rose-455 font-medium">{profileErrors.fullName.message}</p>
              )}
            </div>

            {/* Username */}
            <div>
              <label className="block text-xs font-semibold text-slate-455 uppercase tracking-wider mb-1.5">
                Username
              </label>
              <input
                type="text"
                {...registerProfile('username')}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl py-2.5 px-4 text-slate-200 text-sm focus:outline-none focus:ring-1 focus:ring-violet-500 focus:border-violet-500"
              />
              {profileErrors.username && (
                <p className="mt-1 text-xs text-rose-455 font-medium">{profileErrors.username.message}</p>
              )}
            </div>

            {/* Bio */}
            <div>
              <label className="block text-xs font-semibold text-slate-455 uppercase tracking-wider mb-1.5">
                Biography
              </label>
              <textarea
                {...registerProfile('bio')}
                rows="4"
                placeholder="Write something about yourself..."
                className="w-full bg-slate-950 border border-slate-800 rounded-xl py-2.5 px-4 text-slate-200 text-sm focus:outline-none focus:ring-1 focus:ring-violet-500 focus:border-violet-500"
              />
              {profileErrors.bio && (
                <p className="mt-1 text-xs text-rose-455 font-medium">{profileErrors.bio.message}</p>
              )}
            </div>

            {/* Save Buttons */}
            <div className="flex justify-end space-x-3 pt-2">
              <button
                type="button"
                onClick={() => {
                  setActiveTab('view');
                  setProfileImageFile(null);
                  setImagePreview(null);
                }}
                className="px-5 py-2.5 bg-slate-850 hover:bg-slate-800 text-slate-300 font-semibold rounded-xl text-sm transition-colors"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={isSavingProfile}
                className="px-5 py-2.5 bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-500 hover:to-indigo-500 text-white font-semibold rounded-xl text-sm transition-all shadow-md flex items-center space-x-2 disabled:opacity-50"
              >
                {isSavingProfile && <Loader2 className="w-4 h-4 animate-spin" />}
                <span>{isSavingProfile ? 'Saving...' : 'Save Changes'}</span>
              </button>
            </div>
          </form>
        )}

        {/* 3. Change Password Panel */}
        {activeTab === 'password' && (
          <form onSubmit={handlePasswordSubmit(onPasswordFormSubmit)} className="space-y-5">
            <h2 className="text-lg font-bold text-white mb-4 flex items-center space-x-2">
              <KeyRound className="text-violet-400 w-5 h-5" />
              <span>Update Credentials</span>
            </h2>

            {/* Current Password */}
            <div>
              <label className="block text-xs font-semibold text-slate-455 uppercase tracking-wider mb-1.5">
                Current Password
              </label>
              <input
                type="password"
                {...registerPassword('currentPassword')}
                placeholder="••••••••"
                className="w-full bg-slate-950 border border-slate-800 rounded-xl py-2.5 px-4 text-slate-200 text-sm focus:outline-none focus:ring-1 focus:ring-violet-500 focus:border-violet-500"
              />
              {passwordErrors.currentPassword && (
                <p className="mt-1 text-xs text-rose-455 font-medium">{passwordErrors.currentPassword.message}</p>
              )}
            </div>

            {/* New Password */}
            <div>
              <label className="block text-xs font-semibold text-slate-455 uppercase tracking-wider mb-1.5">
                New Password
              </label>
              <input
                type="password"
                {...registerPassword('newPassword')}
                placeholder="••••••••"
                className="w-full bg-slate-950 border border-slate-800 rounded-xl py-2.5 px-4 text-slate-200 text-sm focus:outline-none focus:ring-1 focus:ring-violet-500 focus:border-violet-500"
              />
              {passwordErrors.newPassword && (
                <p className="mt-1 text-xs text-rose-455 font-medium">{passwordErrors.newPassword.message}</p>
              )}
            </div>

            {/* Confirm New Password */}
            <div>
              <label className="block text-xs font-semibold text-slate-455 uppercase tracking-wider mb-1.5">
                Confirm New Password
              </label>
              <input
                type="password"
                {...registerPassword('confirmNewPassword')}
                placeholder="••••••••"
                className="w-full bg-slate-950 border border-slate-800 rounded-xl py-2.5 px-4 text-slate-200 text-sm focus:outline-none focus:ring-1 focus:ring-violet-500 focus:border-violet-500"
              />
              {passwordErrors.confirmNewPassword && (
                <p className="mt-1 text-xs text-rose-455 font-medium">{passwordErrors.confirmNewPassword.message}</p>
              )}
            </div>

            {/* Save Buttons */}
            <div className="flex justify-end space-x-3 pt-2">
              <button
                type="button"
                onClick={() => {
                  setActiveTab('view');
                  resetPasswordForm();
                }}
                className="px-5 py-2.5 bg-slate-850 hover:bg-slate-800 text-slate-300 font-semibold rounded-xl text-sm transition-colors"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={isSavingPassword}
                className="px-5 py-2.5 bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-500 hover:to-indigo-500 text-white font-semibold rounded-xl text-sm transition-all shadow-md flex items-center space-x-2 disabled:opacity-50"
              >
                {isSavingPassword && <Loader2 className="w-4 h-4 animate-spin" />}
                <span>{isSavingPassword ? 'Updating...' : 'Change Password'}</span>
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};

export default ProfilePage;
