'use client';

import React, { useEffect, useState, use } from 'react';
import { useAuth } from '../../../context/AuthContext';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import LoadingSpinner from '../../../components/LoadingSpinner';
import CommentNode from '../../../components/CommentNode';
import { MessageSquare, ArrowLeft, Calendar, FileText, Send } from 'lucide-react';
import api from '../../../services/api';
import toast from 'react-hot-toast';

const PostDetailPage = ({ params: paramsPromise }) => {
  const params = use(paramsPromise);
  const { id } = params;
  const { user, loading } = useAuth();
  const router = useRouter();

  const [post, setPost] = useState(null);
  const [comments, setComments] = useState([]);
  const [commentTree, setCommentTree] = useState([]);
  const [newCommentContent, setNewCommentContent] = useState('');
  const [isFetchingPost, setIsFetchingPost] = useState(true);
  const [isFetchingComments, setIsFetchingComments] = useState(true);
  const [isPostingComment, setIsPostingComment] = useState(false);

  const fetchPost = async () => {
    try {
      const res = await api.get(`/posts/${id}`);
      if (res.data && res.data.post) {
        setPost(res.data.post);
      }
    } catch (err) {
      toast.error('Failed to retrieve post details');
      router.push('/');
    } finally {
      setIsFetchingPost(false);
    }
  };

  const fetchComments = async () => {
    try {
      const res = await api.get(`/comments/post/${id}`);
      if (res.data && res.data.comments) {
        setComments(res.data.comments);
      }
    } catch (err) {
      console.error('Error fetching comments:', err);
    } finally {
      setIsFetchingComments(false);
    }
  };

  // Build comment tree on comments state change
  useEffect(() => {
    if (comments.length > 0) {
      const tree = buildCommentTree(comments);
      setCommentTree(tree);
    } else {
      setCommentTree([]);
    }
  }, [comments]);

  useEffect(() => {
    if (id) {
      fetchPost();
      fetchComments();
    }
  }, [id]);

  // Recursively constructs comment tree
  const buildCommentTree = (flatComments) => {
    const map = {};
    const roots = [];

    flatComments.forEach((c) => {
      map[c._id] = { ...c, replies: [] };
    });

    flatComments.forEach((c) => {
      const mapped = map[c._id];
      if (c.parentCommentId) {
        const parent = map[c.parentCommentId];
        if (parent) {
          parent.replies.push(mapped);
        } else {
          roots.push(mapped);
        }
      } else {
        roots.push(mapped);
      }
    });

    return roots;
  };

  // Add Comment (top level or reply)
  const handleAddComment = async (content, parentCommentId = null) => {
    try {
      const res = await api.post('/comments', {
        postId: id,
        content,
        parentCommentId,
      });
      if (res.data && res.data.comment) {
        toast.success(parentCommentId ? 'Reply posted!' : 'Comment posted!');
        await fetchComments();
        // Refresh post to update commentsCount
        await fetchPost();
        return true;
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to submit comment');
      return false;
    }
  };

  // Submit Top-Level Comment
  const handleTopLevelSubmit = async (e) => {
    e.preventDefault();
    if (!newCommentContent.trim()) return;
    setIsPostingComment(true);
    const success = await handleAddComment(newCommentContent, null);
    if (success) {
      setNewCommentContent('');
    }
    setIsPostingComment(false);
  };

  // Edit Comment Handler
  const handleEditComment = async (commentId, content) => {
    try {
      await api.put(`/comments/${commentId}`, { content });
      toast.success('Comment updated successfully');
      await fetchComments();
      return true;
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to update comment');
      return false;
    }
  };

  // Delete Comment Handler
  const handleDeleteComment = async (commentId) => {
    try {
      await api.delete(`/comments/${commentId}`);
      toast.success('Comment deleted');
      await fetchComments();
      await fetchPost();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to delete comment');
    }
  };

  if (loading || isFetchingPost || !post) {
    return <LoadingSpinner fullPage />;
  }

  const getImageUrl = (imgPath) => {
    if (!imgPath) return null;
    if (imgPath.startsWith('http')) return imgPath;
    return `http://localhost:5000${imgPath}`;
  };

  const formatDate = (dateStr) => {
    const options = { year: 'numeric', month: 'long', day: 'numeric' };
    return new Date(dateStr).toLocaleDateString(undefined, options);
  };

  const author = post.authorId || { fullName: 'Deleted User', username: 'deleted' };

  return (
    <div className="max-w-4xl mx-auto px-4 py-8 sm:px-6 w-full flex-1">
      {/* Back Button */}
      <Link
        href="/"
        className="inline-flex items-center space-x-1.5 text-slate-450 hover:text-white transition-colors duration-200 mb-6 text-sm group"
      >
        <ArrowLeft className="w-4 h-4 group-hover:-translate-x-0.5 transition-transform" />
        <span>Back to Feed</span>
      </Link>

      <div className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden shadow-2xl p-6 md:p-8 mb-8 relative">
        <div className="absolute -top-12 -right-12 w-48 h-48 bg-indigo-650/10 rounded-full blur-3xl pointer-events-none"></div>

        {/* Post Meta */}
        <div className="flex items-center space-x-3 mb-6">
          {author.profileImage ? (
            <img
              src={getImageUrl(author.profileImage)}
              alt={author.fullName}
              className="w-10 h-10 rounded-full object-cover border border-slate-700"
            />
          ) : (
            <div className="w-10 h-10 rounded-full bg-gradient-to-tr from-violet-600 to-indigo-600 flex items-center justify-center text-white text-base font-bold">
              {author.fullName.charAt(0).toUpperCase()}
            </div>
          )}
          <div>
            <p className="text-white font-semibold text-sm">{author.fullName}</p>
            <div className="flex items-center space-x-2 text-xs text-slate-450 mt-0.5">
              <span>@{author.username}</span>
              <span>•</span>
              <span className="flex items-center space-x-1">
                <Calendar className="w-3.5 h-3.5" />
                <span>{formatDate(post.createdAt)}</span>
              </span>
            </div>
          </div>
        </div>

        {/* Post Title */}
        <h1 className="text-2xl md:text-3xl font-extrabold text-white tracking-tight leading-tight mb-4">
          {post.title}
        </h1>

        {/* Post cover image */}
        {post.image && (
          <div className="border border-slate-800/80 rounded-xl overflow-hidden bg-slate-950 aspect-video mb-6">
            <img
              src={getImageUrl(post.image)}
              alt={post.title}
              className="w-full h-full object-cover"
            />
          </div>
        )}

        {/* Post Content */}
        <div className="text-slate-250 text-sm sm:text-base leading-relaxed whitespace-pre-wrap font-sans">
          {post.content}
        </div>
      </div>

      {/* Discussion Area */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 md:p-8 shadow-xl">
        <h2 className="text-lg font-bold text-white mb-6 flex items-center space-x-2 border-b border-slate-800 pb-3">
          <MessageSquare className="w-5 h-5 text-indigo-400" />
          <span>Comments ({post.commentsCount})</span>
        </h2>

        {/* Add comment Form */}
        {user ? (
          <form onSubmit={handleTopLevelSubmit} className="mb-8">
            <div className="flex items-start space-x-3">
              {user.profileImage ? (
                <img
                  src={getImageUrl(user.profileImage)}
                  alt={user.fullName}
                  className="w-9 h-9 rounded-full object-cover border border-slate-700"
                />
              ) : (
                <div className="w-9 h-9 rounded-full bg-slate-800 flex items-center justify-center text-white text-xs font-bold border border-slate-700">
                  {user.fullName.charAt(0).toUpperCase()}
                </div>
              )}
              <div className="flex-1">
                <textarea
                  placeholder="Share your thoughts on this post..."
                  value={newCommentContent}
                  onChange={(e) => setNewCommentContent(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl p-3 text-slate-200 text-sm focus:outline-none focus:ring-1 focus:ring-violet-500 focus:border-violet-500 placeholder:text-slate-600 transition-all"
                  rows="3"
                  required
                />
                <div className="flex justify-end mt-2">
                  <button
                    type="submit"
                    disabled={isPostingComment || !newCommentContent.trim()}
                    className="flex items-center space-x-1.5 bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-500 hover:to-indigo-500 text-white font-semibold py-2 px-5 rounded-xl shadow-md transition-all text-xs disabled:opacity-50 disabled:pointer-events-none hover:scale-[1.01]"
                  >
                    {isPostingComment ? (
                      'Posting...'
                    ) : (
                      <>
                        <Send className="w-3.5 h-3.5" />
                        <span>Post Comment</span>
                      </>
                    )}
                  </button>
                </div>
              </div>
            </div>
          </form>
        ) : (
          <div className="bg-slate-950/60 border border-slate-855 rounded-xl p-5 text-center mb-8">
            <p className="text-slate-400 text-sm mb-3">You must be logged in to participate in the discussion.</p>
            <div className="flex justify-center space-x-2">
              <Link href="/login" className="bg-violet-600 hover:bg-violet-550 text-white font-semibold px-4 py-1.5 rounded-lg text-xs transition-colors">
                Sign In
              </Link>
              <Link href="/register" className="bg-slate-800 hover:bg-slate-750 text-slate-400 hover:text-white border border-slate-700 px-4 py-1.5 rounded-lg text-xs transition-colors">
                Register
              </Link>
            </div>
          </div>
        )}

        {/* Comments Tree list */}
        {isFetchingComments ? (
          <LoadingSpinner />
        ) : commentTree.length === 0 ? (
          <p className="text-slate-500 text-center py-6 text-sm">No comments yet. Start the conversation!</p>
        ) : (
          <div className="space-y-4">
            {commentTree.map((comment) => (
              <CommentNode
                key={comment._id}
                comment={comment}
                onAddReply={handleAddComment}
                onEditComment={handleEditComment}
                onDeleteComment={handleDeleteComment}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default PostDetailPage;
