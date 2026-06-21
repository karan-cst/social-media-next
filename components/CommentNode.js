'use client';

import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { Reply, Edit2, Trash2, Check, X, Calendar } from 'lucide-react';

const CommentNode = ({ comment, onAddReply, onEditComment, onDeleteComment }) => {
  const { user } = useAuth();
  const [isReplying, setIsReplying] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [replyContent, setReplyContent] = useState('');
  const [editContent, setEditContent] = useState(comment.content);
  const [isSubmittingReply, setIsSubmittingReply] = useState(false);
  const [isSubmittingEdit, setIsSubmittingEdit] = useState(false);

  const isOwner = user && comment.userId && user._id === comment.userId._id;

  const getImageUrl = (imgPath) => {
    if (!imgPath) return null;
    if (imgPath.startsWith('http')) return imgPath;
    return `http://localhost:5000${imgPath}`;
  };

  const handleReplySubmit = async (e) => {
    e.preventDefault();
    if (!replyContent.trim()) return;
    setIsSubmittingReply(true);
    const success = await onAddReply(replyContent, comment._id);
    if (success) {
      setReplyContent('');
      setIsReplying(false);
    }
    setIsSubmittingReply(false);
  };

  const handleEditSubmit = async (e) => {
    e.preventDefault();
    if (!editContent.trim() || editContent === comment.content) {
      setIsEditing(false);
      return;
    }
    setIsSubmittingEdit(true);
    const success = await onEditComment(comment._id, editContent);
    if (success) {
      setIsEditing(false);
    }
    setIsSubmittingEdit(false);
  };

  const formatDate = (dateStr) => {
    const options = { year: 'numeric', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' };
    return new Date(dateStr).toLocaleDateString(undefined, options);
  };

  const author = comment.userId || { fullName: 'Unknown User', username: 'deleted' };

  return (
    <div className="flex flex-col text-slate-200 mt-2">
      {/* Main Comment Body */}
      <div className="bg-slate-900/40 border border-slate-800/60 rounded-xl p-4 transition-all duration-200 hover:border-slate-800">
        {/* Comment Header */}
        <div className="flex items-center justify-between mb-2">
          <div className="flex items-center space-x-2.5">
            {comment.isDeleted ? (
              <div className="w-7 h-7 rounded-full bg-slate-800 flex items-center justify-center text-slate-500 text-xs font-bold">
                D
              </div>
            ) : author.profileImage ? (
              <img
                src={getImageUrl(author.profileImage)}
                alt={author.fullName}
                className="w-7 h-7 rounded-full object-cover border border-slate-700"
              />
            ) : (
              <div className="w-7 h-7 rounded-full bg-slate-800 flex items-center justify-center text-indigo-400 text-xs font-bold border border-slate-700">
                {author.fullName.charAt(0).toUpperCase()}
              </div>
            )}
            <div>
              <span className="text-slate-300 font-semibold text-sm">
                {comment.isDeleted ? 'Deleted User' : author.fullName}
              </span>
              {!comment.isDeleted && (
                <span className="text-slate-500 text-xs ml-1.5">@{author.username}</span>
              )}
            </div>
          </div>
          
          <div className="flex items-center text-[10px] text-slate-500 space-x-1">
            <Calendar className="w-3.5 h-3.5" />
            <span>{formatDate(comment.createdAt)}</span>
          </div>
        </div>

        {/* Comment Content */}
        <div className="text-sm text-slate-300 pl-9 mb-2 leading-relaxed">
          {isEditing ? (
            <form onSubmit={handleEditSubmit} className="mt-1">
              <textarea
                value={editContent}
                onChange={(e) => setEditContent(e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2.5 text-slate-200 text-sm focus:outline-none focus:ring-1 focus:ring-violet-500 focus:border-violet-500"
                rows="2"
                required
              />
              <div className="flex justify-end space-x-2 mt-2">
                <button
                  type="button"
                  onClick={() => {
                    setIsEditing(false);
                    setEditContent(comment.content);
                  }}
                  className="flex items-center space-x-1 px-2.5 py-1 bg-slate-850 hover:bg-slate-800 rounded text-xs text-slate-400 font-medium transition-colors"
                >
                  <X className="w-3 h-3" />
                  <span>Cancel</span>
                </button>
                <button
                  type="submit"
                  disabled={isSubmittingEdit}
                  className="flex items-center space-x-1 px-2.5 py-1 bg-violet-650 hover:bg-violet-600 rounded text-xs text-white font-medium transition-colors"
                >
                  <Check className="w-3 h-3" />
                  <span>{isSubmittingEdit ? 'Saving...' : 'Save'}</span>
                </button>
              </div>
            </form>
          ) : (
            <p className={comment.isDeleted ? 'text-slate-500 italic' : ''}>
              {comment.content}
            </p>
          )}
        </div>

        {/* Comment Actions */}
        {!comment.isDeleted && user && (
          <div className="flex items-center space-x-4 pl-9 mt-1 text-slate-450 text-xs">
            <button
              onClick={() => {
                setIsReplying(!isReplying);
                setIsEditing(false);
              }}
              className="flex items-center space-x-1 hover:text-indigo-400 transition-colors"
            >
              <Reply className="w-3.5 h-3.5" />
              <span>Reply</span>
            </button>

            {isOwner && !isEditing && (
              <>
                <button
                  onClick={() => {
                    setIsEditing(true);
                    setIsReplying(false);
                  }}
                  className="flex items-center space-x-1 hover:text-violet-400 transition-colors"
                >
                  <Edit2 className="w-3.5 h-3.5" />
                  <span>Edit</span>
                </button>
                <button
                  onClick={() => {
                    if (window.confirm('Are you sure you want to delete this comment?')) {
                      onDeleteComment(comment._id);
                    }
                  }}
                  className="flex items-center space-x-1 hover:text-rose-400 transition-colors"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>Delete</span>
                </button>
              </>
            )}
          </div>
        )}
      </div>

      {/* Reply Form */}
      {isReplying && (
        <form onSubmit={handleReplySubmit} className="mt-2 ml-9 p-3 border border-slate-800/80 bg-slate-900/20 rounded-xl max-w-xl animate-in slide-in-from-top-2 duration-150">
          <textarea
            placeholder={`Reply to @${author.username}...`}
            value={replyContent}
            onChange={(e) => setReplyContent(e.target.value)}
            className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2.5 text-slate-200 text-sm focus:outline-none focus:ring-1 focus:ring-violet-500 focus:border-violet-500"
            rows="2"
            required
          />
          <div className="flex justify-end space-x-2 mt-2">
            <button
              type="button"
              onClick={() => {
                setIsReplying(false);
                setReplyContent('');
              }}
              className="px-3 py-1 bg-slate-850 hover:bg-slate-800 rounded-lg text-xs text-slate-400 font-medium transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmittingReply}
              className="px-3 py-1 bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-500 hover:to-indigo-500 text-white rounded-lg text-xs font-semibold transition-colors shadow-md"
            >
              {isSubmittingReply ? 'Posting...' : 'Post Reply'}
            </button>
          </div>
        </form>
      )}

      {/* Recursive Replies Thread */}
      {comment.replies && comment.replies.length > 0 && (
        <div className="pl-4 md:pl-6 border-l border-slate-850 mt-2 space-y-2.5 ml-3 md:ml-4">
          {comment.replies.map((reply) => (
            <CommentNode
              key={reply._id}
              comment={reply}
              onAddReply={onAddReply}
              onEditComment={onEditComment}
              onDeleteComment={onDeleteComment}
            />
          ))}
        </div>
      )}
    </div>
  );
};

export default CommentNode;
