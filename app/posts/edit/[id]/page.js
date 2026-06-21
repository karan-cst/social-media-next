'use client';

import React, { useEffect, useState, use } from 'react';
import { useAuth } from '../../../../context/AuthContext';
import { useRouter } from 'next/navigation';
import LoadingSpinner from '../../../../components/LoadingSpinner';
import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import { postSchema } from '../../../../validations/yupSchemas';
import { Edit3, Image, UploadCloud, X, Loader2 } from 'lucide-react';
import api from '../../../../services/api';
import toast from 'react-hot-toast';

const EditPostPage = ({ params: paramsPromise }) => {
  const params = use(paramsPromise);
  const { id } = params;
  const { user, loading } = useAuth();
  const router = useRouter();

  const [post, setPost] = useState(null);
  const [selectedFile, setSelectedFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState(null);
  const [isFetching, setIsFetching] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors },
  } = useForm({
    resolver: yupResolver(postSchema),
  });

  // Fetch the post
  useEffect(() => {
    const fetchPost = async () => {
      try {
        const res = await api.get(`/posts/${id}`);
        if (res.data && res.data.post) {
          const fetchedPost = res.data.post;
          setPost(fetchedPost);

          // Pre-fill values
          setValue('title', fetchedPost.title);
          setValue('content', fetchedPost.content);
          if (fetchedPost.image) {
            setPreviewUrl(
              fetchedPost.image.startsWith('http')
                ? fetchedPost.image
                : `http://localhost:5000${fetchedPost.image}`
            );
          }
        }
      } catch (err) {
        toast.error('Failed to retrieve post details');
        router.push('/');
      } finally {
        setIsFetching(false);
      }
    };

    if (id) {
      fetchPost();
    }
  }, [id, setValue, router]);

  // Auth & Ownership Checks
  useEffect(() => {
    if (!loading) {
      if (!user) {
        toast.error('Please log in first');
        router.push('/login');
      } else if (post && post.authorId && post.authorId._id !== user._id) {
        toast.error('You are not authorized to edit this post');
        router.push('/');
      }
    }
  }, [user, loading, post, router]);

  if (loading || isFetching || !post || !user) {
    return <LoadingSpinner fullPage />;
  }

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setSelectedFile(file);
      setPreviewUrl(URL.createObjectURL(file));
    }
  };

  const clearImage = () => {
    setSelectedFile(null);
    setPreviewUrl(null);
  };

  const onSubmit = async (data) => {
    setIsSubmitting(true);
    const formData = new FormData();
    formData.append('title', data.title);
    formData.append('content', data.content);
    
    if (selectedFile) {
      formData.append('image', selectedFile);
    } else if (!previewUrl) {
      // If image preview was cleared, let's keep it empty
      formData.append('image', '');
    }

    try {
      await api.put(`/posts/${id}`, formData);
      toast.success('Post updated successfully!');
      router.push(`/posts/${id}`);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to update post');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto px-4 py-8 sm:px-6 w-full flex-1 flex flex-col justify-center">
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 md:p-8 shadow-xl relative overflow-hidden">
        {/* Glow decoration */}
        <div className="absolute -top-12 -right-12 w-48 h-48 bg-violet-650/10 rounded-full blur-3xl pointer-events-none"></div>

        <div className="mb-6 flex items-center space-x-3 border-b border-slate-800 pb-4">
          <div className="bg-violet-600/20 p-2 rounded-xl text-violet-400">
            <Edit3 className="w-6 h-6" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-white">Edit Post</h1>
            <p className="text-slate-400 text-xs mt-0.5">Modify your title, content, or cover image.</p>
          </div>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
          {/* Post Title */}
          <div>
            <label className="block text-xs font-semibold text-slate-455 uppercase tracking-wider mb-1.5">
              Title
            </label>
            <input
              type="text"
              placeholder="Post title..."
              {...register('title')}
              className="w-full bg-slate-950 border border-slate-800 rounded-xl py-3 px-4 text-slate-200 text-sm focus:outline-none focus:ring-1 focus:ring-violet-500 focus:border-violet-500 placeholder:text-slate-650 transition-all"
            />
            {errors.title && (
              <p className="mt-1 text-xs text-rose-455 font-medium">{errors.title.message}</p>
            )}
          </div>

          {/* Post Content */}
          <div>
            <label className="block text-xs font-semibold text-slate-455 uppercase tracking-wider mb-1.5">
              Content
            </label>
            <textarea
              placeholder="Post content details..."
              {...register('content')}
              rows="6"
              className="w-full bg-slate-950 border border-slate-800 rounded-xl py-3 px-4 text-slate-200 text-sm focus:outline-none focus:ring-1 focus:ring-violet-500 focus:border-violet-500 placeholder:text-slate-650 transition-all"
            />
            {errors.content && (
              <p className="mt-1 text-xs text-rose-455 font-medium">{errors.content.message}</p>
            )}
          </div>

          {/* Optional Post Image */}
          <div>
            <label className="block text-xs font-semibold text-slate-455 uppercase tracking-wider mb-1.5">
              Optional Banner Image
            </label>

            {previewUrl ? (
              <div className="relative border border-slate-855 rounded-xl overflow-hidden bg-slate-950 aspect-video">
                <img
                  src={previewUrl}
                  alt="Post preview"
                  className="w-full h-full object-cover"
                />
                <button
                  type="button"
                  onClick={clearImage}
                  className="absolute top-3 right-3 p-1.5 bg-slate-900/80 hover:bg-slate-900 rounded-full text-slate-300 hover:text-white transition-colors"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            ) : (
              <label className="border-2 border-dashed border-slate-800 hover:border-slate-700 bg-slate-950/40 hover:bg-slate-950/70 rounded-xl p-8 flex flex-col items-center justify-center cursor-pointer transition-all group">
                <UploadCloud className="w-10 h-10 text-slate-500 group-hover:text-violet-400 group-hover:scale-105 transition-all duration-200 mb-2" />
                <span className="text-slate-300 font-semibold text-sm">Upload a new image</span>
                <span className="text-slate-500 text-xs mt-1">Drag and drop or click to browse</span>
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleFileChange}
                  className="hidden"
                />
              </label>
            )}
          </div>

          {/* Form Actions */}
          <div className="flex justify-end space-x-3 pt-3 border-t border-slate-800/80">
            <button
              type="button"
              onClick={() => router.push(`/posts/${id}`)}
              className="px-5 py-2.5 bg-slate-850 hover:bg-slate-800 text-slate-300 font-semibold rounded-xl text-sm transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="px-5 py-2.5 bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-500 hover:to-indigo-500 text-white font-semibold rounded-xl text-sm transition-all shadow-md flex items-center space-x-2 disabled:opacity-50"
            >
              {isSubmitting && <Loader2 className="w-4 h-4 animate-spin" />}
              <span>{isSubmitting ? 'Saving...' : 'Save Changes'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default EditPostPage;
