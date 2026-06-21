'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useAuth } from '../context/AuthContext';
import { MessageSquare, Calendar, Edit2, Trash2, ShieldAlert } from 'lucide-react';
import api from '../services/api';
import toast from 'react-hot-toast';

const PostCard = ({ post, onDeleteSuccess }) => {
  const { user } = useAuth();
  const [isDeleting, setIsDeleting] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);

  const isOwner = user && post.authorId && user._id === post.authorId._id;

  const getImageUrl = (imgPath) => {
    if (!imgPath) return null;
    if (imgPath.startsWith('http')) return imgPath;
    return `http://localhost:5000${imgPath}`;
  };

  const handleDelete = async () => {
    setIsDeleting(true);
    try {
      await api.delete(`/posts/${post._id}`);
      toast.success('Post deleted successfully');
      if (onDeleteSuccess) {
        onDeleteSuccess(post._id);
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to delete post');
      setIsDeleting(false);
      setShowConfirm(false);
    }
  };

  const formatDate = (dateStr) => {
    const options = { year: 'numeric', month: 'short', day: 'numeric' };
    return new Date(dateStr).toLocaleDateString(undefined, options);
  };

  const author = post.authorId || { fullName: 'Unknown', username: 'deleted_user' };

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-xl overflow-hidden shadow-lg hover:shadow-2xl transition-all duration-300 flex flex-col h-full">
      {/* Post Image */}
      {post.image && (
        <div className="relative aspect-video w-full overflow-hidden bg-slate-950">
          <img
            src={getImageUrl(post.image)}
            alt={post.title}
            className="w-full h-full object-cover hover:scale-105 transition-transform duration-500"
          />
        </div>
      )}

      <div className="p-5 flex-1 flex flex-col justify-between">
        <div>
          {/* Author info */}
          <div className="flex items-center space-x-3 mb-4">
            {author.profileImage ? (
              <img
                src={getImageUrl(author.profileImage)}
                alt={author.fullName}
                className="w-9 h-9 rounded-full object-cover border border-slate-700"
              />
            ) : (
              <div className="w-9 h-9 rounded-full bg-gradient-to-tr from-violet-600 to-indigo-600 flex items-center justify-center text-white text-sm font-bold">
                {author.fullName.charAt(0).toUpperCase()}
              </div>
            )}
            <div>
              <p className="text-white font-medium text-sm leading-none mb-1">{author.fullName}</p>
              <p className="text-slate-400 text-xs leading-none">@{author.username}</p>
            </div>
          </div>

          {/* Title */}
          <Link href={`/posts/${post._id}`}>
            <h3 className="text-white text-lg font-bold hover:text-indigo-400 transition-colors duration-200 line-clamp-2 mb-2">
              {post.title}
            </h3>
          </Link>

          {/* Content Snippet */}
          <p className="text-slate-350 text-sm line-clamp-3 mb-4">
            {post.content}
          </p>
        </div>

        {/* Card Footer Actions */}
        <div className="border-t border-slate-800/80 pt-4 flex items-center justify-between text-xs text-slate-400 mt-auto">
          <div className="flex items-center space-x-4">
            <Link href={`/posts/${post._id}`} className="flex items-center space-x-1.5 hover:text-indigo-400 transition-colors">
              <MessageSquare className="w-4 h-4" />
              <span>{post.commentsCount} {post.commentsCount === 1 ? 'Comment' : 'Comments'}</span>
            </Link>
            <div className="flex items-center space-x-1">
              <Calendar className="w-4 h-4" />
              <span>{formatDate(post.createdAt)}</span>
            </div>
          </div>

          {/* Owner controls */}
          {isOwner && (
            <div className="flex items-center space-x-2">
              <Link
                href={`/posts/edit/${post._id}`}
                className="p-1.5 text-slate-400 hover:text-violet-400 hover:bg-slate-800 rounded-lg transition-colors"
                title="Edit Post"
              >
                <Edit2 className="w-3.5 h-3.5" />
              </Link>
              <button
                onClick={() => setShowConfirm(true)}
                className="p-1.5 text-slate-400 hover:text-rose-400 hover:bg-slate-800 rounded-lg transition-colors"
                title="Delete Post"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Confirmation Modal Overlay */}
      {showConfirm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-xl p-6 max-w-sm w-full shadow-2xl animate-in fade-in zoom-in duration-200">
            <div className="flex items-center space-x-3 text-rose-500 mb-4">
              <ShieldAlert className="w-8 h-8" />
              <h4 className="text-white text-base font-bold">Delete Post</h4>
            </div>
            <p className="text-slate-300 text-sm mb-6">
              Are you sure you want to delete this post? This will permanently remove all associated comments as well.
            </p>
            <div className="flex justify-end space-x-3">
              <button
                onClick={() => setShowConfirm(false)}
                disabled={isDeleting}
                className="bg-slate-800 hover:bg-slate-750 text-slate-300 px-4 py-2 rounded-lg font-medium text-sm transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={handleDelete}
                disabled={isDeleting}
                className="bg-rose-600 hover:bg-rose-500 text-white px-4 py-2 rounded-lg font-medium text-sm transition-colors flex items-center space-x-2"
              >
                {isDeleting ? 'Deleting...' : 'Delete'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default PostCard;
