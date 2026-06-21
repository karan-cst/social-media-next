'use client';

import React, { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import PostCard from '../components/PostCard';
import LoadingSpinner from '../components/LoadingSpinner';
import { Search, ChevronLeft, ChevronRight, MessageSquareCode, Plus } from 'lucide-react';
import api from '../services/api';
import toast from 'react-hot-toast';
import Link from 'next/link';

const FeedPage = () => {
  const { user } = useAuth();
  
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [searchInput, setSearchInput] = useState('');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalPosts, setTotalPosts] = useState(0);

  const fetchPosts = async (currentPage, searchQuery) => {
    setLoading(true);
    try {
      const res = await api.get('/posts', {
        params: {
          page: currentPage,
          limit: 6,
          search: searchQuery,
        },
      });
      if (res.data) {
        setPosts(res.data.posts);
        setTotalPages(res.data.pages || 1);
        setTotalPosts(res.data.total || 0);
      }
    } catch (err) {
      toast.error('Could not fetch posts. Check connection.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPosts(page, search);
  }, [page, search]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    setPage(1);
    setSearch(searchInput);
  };

  const handleClearSearch = () => {
    setSearchInput('');
    setSearch('');
    setPage(1);
  };

  const handlePageChange = (newPage) => {
    if (newPage >= 1 && newPage <= totalPages) {
      setPage(newPage);
      // Scroll to top of posts container
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const handlePostDeleted = (deletedPostId) => {
    setPosts(posts.filter((p) => p._id !== deletedPostId));
    setTotalPosts((prev) => Math.max(0, prev - 1));
    // If page is now empty and not page 1, fetch previous page
    if (posts.length === 1 && page > 1) {
      setPage(page - 1);
    } else {
      fetchPosts(page, search);
    }
  };

  return (
    <div className="max-w-6xl mx-auto px-4 py-8 sm:px-6 w-full flex-1 flex flex-col">
      {/* Hero Header */}
      <div className="text-center py-12 px-4 relative overflow-hidden bg-slate-900 border border-slate-800 rounded-3xl mb-8 shadow-2xl">
        <div className="absolute -top-16 -left-16 w-56 h-56 bg-indigo-500/10 rounded-full blur-3xl pointer-events-none"></div>
        <div className="absolute -bottom-16 -right-16 w-56 h-56 bg-violet-500/10 rounded-full blur-3xl pointer-events-none"></div>
        
        <h1 className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight mb-3">
          Explore the Sphere of Knowledge
        </h1>
        <p className="text-slate-400 text-sm sm:text-base max-w-xl mx-auto mb-6">
          Share your ideas, read articles from authors worldwide, and dive into nested multi-level discussions.
        </p>

        {user ? (
          <Link
            href="/posts/create"
            className="inline-flex items-center space-x-1.5 bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-500 hover:to-indigo-500 text-white font-semibold py-2.5 px-6 rounded-xl shadow-lg hover:shadow-violet-600/30 hover:scale-[1.02] active:scale-[0.98] transition-all duration-200 text-sm"
          >
            <Plus className="w-4 h-4" />
            <span>Create new post</span>
          </Link>
        ) : (
          <div className="flex justify-center space-x-3">
            <Link
              href="/register"
              className="bg-violet-600 hover:bg-violet-550 text-white font-semibold py-2 px-5 rounded-xl text-sm transition-all"
            >
              Get Started
            </Link>
            <Link
              href="/login"
              className="bg-slate-800 hover:bg-slate-750 text-slate-350 hover:text-white border border-slate-700 font-semibold py-2 px-5 rounded-xl text-sm transition-all"
            >
              Sign In
            </Link>
          </div>
        )}
      </div>

      {/* Search Bar */}
      <div className="mb-8 max-w-lg mx-auto w-full">
        <form onSubmit={handleSearchSubmit} className="relative flex items-center">
          <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center text-slate-500 pointer-events-none">
            <Search className="h-5 w-5" />
          </div>
          <input
            type="text"
            placeholder="Search by title, content, or @username..."
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            className="w-full bg-slate-900 border border-slate-800 rounded-2xl py-3 pl-11 pr-24 text-slate-200 text-sm focus:outline-none focus:ring-1 focus:ring-violet-500 focus:border-violet-500 placeholder:text-slate-550 transition-all shadow-md"
          />
          <div className="absolute right-2 flex space-x-1">
            {search && (
              <button
                type="button"
                onClick={handleClearSearch}
                className="bg-slate-800 text-slate-400 hover:text-white font-medium py-1.5 px-3 rounded-xl text-xs transition-colors"
              >
                Clear
              </button>
            )}
            <button
              type="submit"
              className="bg-violet-650 hover:bg-violet-600 text-white font-semibold py-1.5 px-4 rounded-xl text-xs transition-colors shadow-sm"
            >
              Search
            </button>
          </div>
        </form>
      </div>

      {/* Main Grid */}
      <div className="flex-1">
        {loading ? (
          <div className="min-h-[300px] flex items-center justify-center">
            <LoadingSpinner />
          </div>
        ) : posts.length === 0 ? (
          <div className="text-center py-16 bg-slate-900/30 border border-slate-800 border-dashed rounded-3xl max-w-md mx-auto px-6">
            <div className="bg-slate-800/50 p-4 rounded-full w-14 h-14 mx-auto mb-4 flex items-center justify-center text-slate-500">
              <MessageSquareCode className="w-8 h-8" />
            </div>
            <h3 className="text-white text-base font-bold mb-1">No posts found</h3>
            <p className="text-slate-450 text-xs mb-6">
              {search
                ? "No matching posts match your search query. Try other keywords."
                : "No posts have been published yet. Be the first to publish a post!"}
            </p>
            {search ? (
              <button
                onClick={handleClearSearch}
                className="bg-slate-800 hover:bg-slate-750 text-slate-200 px-4 py-2 rounded-xl text-xs font-semibold border border-slate-700 transition-colors"
              >
                Reset Search Filters
              </button>
            ) : user ? (
              <Link
                href="/posts/create"
                className="bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-500 hover:to-indigo-500 text-white px-4 py-2 rounded-xl text-xs font-semibold transition-all shadow-md"
              >
                Create a Post
              </Link>
            ) : null}
          </div>
        ) : (
          <>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
              {posts.map((post) => (
                <PostCard
                  key={post._id}
                  post={post}
                  onDeleteSuccess={handlePostDeleted}
                />
              ))}
            </div>

            {/* Pagination Controls */}
            {totalPages > 1 && (
              <div className="flex items-center justify-center space-x-2 py-4 mt-4 border-t border-slate-850">
                <button
                  onClick={() => handlePageChange(page - 1)}
                  disabled={page === 1}
                  className="p-2 bg-slate-900 border border-slate-800 hover:bg-slate-850 hover:border-slate-700 rounded-xl text-slate-300 disabled:opacity-40 disabled:pointer-events-none transition-colors"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                
                {Array.from({ length: totalPages }, (_, i) => i + 1).map((p) => (
                  <button
                    key={p}
                    onClick={() => handlePageChange(p)}
                    className={`w-9 h-9 rounded-xl text-xs font-semibold transition-all border ${
                      page === p
                        ? 'bg-violet-600 border-violet-555 text-white shadow-lg shadow-violet-600/20'
                        : 'bg-slate-900 border-slate-800 hover:bg-slate-850 hover:border-slate-700 text-slate-350'
                    }`}
                  >
                    {p}
                  </button>
                ))}

                <button
                  onClick={() => handlePageChange(page + 1)}
                  disabled={page === totalPages}
                  className="p-2 bg-slate-900 border border-slate-800 hover:bg-slate-850 hover:border-slate-700 rounded-xl text-slate-300 disabled:opacity-40 disabled:pointer-events-none transition-colors"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
};

export default FeedPage;
