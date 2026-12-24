"use client";

import { Suspense, useState, useEffect, useRef, useCallback } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { AppSidebar } from "@/components/feed/AppSidebar";
import { RightSidebar } from "@/components/feed/RightSidebar";
import { PostCard, Post } from "@/components/feed/PostCard";
import { FeedListSkeleton } from "@/components/skeletons";
import { CreatePostModal } from "@/components/feed/CreatePostModal";
import { ReportPostModal } from "@/components/feed/ReportPostModal";
import { useAuthStore } from "@/store/useAuthStore";
import { apiFetch } from "@/lib/api";
import { startFollowRealtime } from "@/lib/subscribeFollowEvents";
import { applyFeedCounts, applyPostRowCounts, subscribeYardFeed } from "@/lib/subscribeYardFeed";
import { subscribePetBadges } from "@/lib/subscribePetBadges";
import { appendUniqueById, prependUniqueById, PAGE_SIZE } from "@/lib/pagination";
import { getPetSpecies, getPostVerb } from "@/lib/petVerbMap";
import { useUnreadNotificationCount } from "@/hooks/useUnreadNotificationCount";
import { BrandLogo } from "@/components/BrandLogo";
import {
  captionHasHashtag,
  HASHTAGS_UPDATED_EVENT,
  normalizeHashtagSlug,
} from "@/lib/hashtags";

interface TrendingHashtag {
  name: string;
  usage_count: number;
}

function FeedPageContent() {
  const searchParams = useSearchParams();
  const activeHashtagSlug = normalizeHashtagSlug(searchParams.get("hashtag"));

  const { activePet, user } = useAuthStore();
  const { count: unreadCount } = useUnreadNotificationCount();
  const postVerb = getPostVerb(getPetSpecies(activePet));
  const postVerbLower = postVerb.toLowerCase();
  const petIdRef = useRef(activePet?.id);
  petIdRef.current = activePet?.id;
  const activeHashtagRef = useRef<string | null>(activeHashtagSlug);
  activeHashtagRef.current = activeHashtagSlug;

  const [posts, setPosts] = useState<Post[]>([]);
  const [loading, setLoading] = useState(true);
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [reportingPostId, setReportingPostId] = useState<string | null>(null);
  const [communities, setCommunities] = useState<{ id: string; name: string }[]>([]);
  const [trendingHashtags, setTrendingHashtags] = useState<TrendingHashtag[]>([]);
  const [loadingMore, setLoadingMore] = useState(false);
  const pageRef = useRef(1);
  const hasMoreRef = useRef(true);
  const loadingMoreRef = useRef(false);
  const sentinelRef = useRef<HTMLDivElement | null>(null);

  const fetchTrendingHashtags = useCallback(() => {
    apiFetch<TrendingHashtag[]>("/posts/trending-hashtags?limit=5")
      .then((data) => {
        if (Array.isArray(data)) setTrendingHashtags(data);
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    startFollowRealtime();
    apiFetch("/auth/communities")
      .then((data) => {
        if (data && Array.isArray(data)) setCommunities(data);
      })
      .catch(() => {});
    fetchTrendingHashtags();
  }, [fetchTrendingHashtags]);

  useEffect(() => {
    window.addEventListener(HASHTAGS_UPDATED_EVENT, fetchTrendingHashtags);
    return () => window.removeEventListener(HASHTAGS_UPDATED_EVENT, fetchTrendingHashtags);
  }, [fetchTrendingHashtags]);

  useEffect(() => {
    let cancelled = false;
    const petQuery = activePet?.id ? `&petId=${activePet.id}` : "";
    const hashtagQuery = activeHashtagSlug
      ? `&hashtag=${encodeURIComponent(activeHashtagSlug)}`
      : "";
    setLoading(true);
    pageRef.current = 1;
    apiFetch(`/posts/feed?page=1&limit=${PAGE_SIZE}${petQuery}${hashtagQuery}`)
      .then((data) => {
        if (!cancelled && data && Array.isArray(data.posts)) {
          setPosts(data.posts);
          hasMoreRef.current = Boolean(data.hasMore);
        }
      })
      .catch((err) => {
        if (!cancelled) console.error("[FeedPage] Error fetching feed:", err);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [activePet?.id, activeHashtagSlug]);

  useEffect(() => {
    const node = sentinelRef.current;
    if (!node) return;
    const observer = new IntersectionObserver(
      (entries) => {
        if (!entries[0]?.isIntersecting || loadingMoreRef.current || !hasMoreRef.current) return;
        loadingMoreRef.current = true;
        setLoadingMore(true);
        const nextPage = pageRef.current + 1;
        const petQuery = petIdRef.current ? `&petId=${petIdRef.current}` : "";
        const hashtagQuery = activeHashtagRef.current
          ? `&hashtag=${encodeURIComponent(activeHashtagRef.current)}`
          : "";
        apiFetch(`/posts/feed?page=${nextPage}&limit=${PAGE_SIZE}${petQuery}${hashtagQuery}`)
          .then((data) => {
            if (Array.isArray(data?.posts)) {
              setPosts((prev) => appendUniqueById(prev, data.posts));
              pageRef.current = nextPage;
              hasMoreRef.current = Boolean(data.hasMore);
            }
          })
          .finally(() => {
            loadingMoreRef.current = false;
            setLoadingMore(false);
          });
      },
      { rootMargin: "200px" },
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, [loading, posts.length, activeHashtagSlug]);

  useEffect(() => {
    const unsubFeed = subscribeYardFeed({
      onPost: (payload) => {
        if (!payload?.id) return;
        if (
          activeHashtagRef.current &&
          !captionHasHashtag(payload.caption, activeHashtagRef.current)
        ) {
          return;
        }
        setPosts((prev) => prependUniqueById(prev, payload));
      },
      onCounts: (payload) => {
        setPosts((prev) => applyFeedCounts(prev, payload, petIdRef.current));
      },
      onPostRow: (row) => {
        setPosts((prev) => applyPostRowCounts(prev, row));
      },
      onRemove: (removedId) => {
        setPosts((prev) => prev.filter((p) => p.id !== removedId));
      },
    });

    const unsubBadges = subscribePetBadges((payload) => {
      setPosts((prev) =>
        prev.map((post) =>
          post.pets?.id === payload.petId
            ? {
                ...post,
                pets: {
                  ...post.pets,
                  is_verified: payload.is_verified,
                  is_founding_pet: payload.is_founding_pet,
                },
              }
            : post,
        ),
      );
    });

    return () => {
      unsubFeed();
      unsubBadges();
    };
  }, []);

  const handlePostCreated = (newPost: Post) => {
    fetchTrendingHashtags();
    if (
      activeHashtagRef.current &&
      !captionHasHashtag(newPost.caption, activeHashtagRef.current)
    ) {
      return;
    }
    setPosts((prev) => prependUniqueById(prev, newPost));
  };

  const petName = activePet?.name || user?.name || "companion";

  return (
    <div
      className="min-h-screen flex"
      style={{
        background: "#FDF8F2",
        fontFamily: "Plus Jakarta Sans, sans-serif",
      }}
    >
      {/* App Sidebar (Desktop) */}
      <AppSidebar />

      {/* Center Feed Column */}
      <main className="flex-1 min-w-0 max-w-[640px] px-4 md:px-6 pt-6 pb-24 mx-auto w-full flex flex-col gap-5">
        {/* Mobile Sticky Top Header */}
        <header className="flex md:hidden items-center justify-between py-2 border-b border-[#ede8e1]">
          <BrandLogo size={28} href="/feed" wordmarkClassName="text-[20px]" />
          <div className="flex items-center gap-2 shrink-0">
            <Link
              href="/notifications"
              className="inline-flex items-center gap-1.5 whitespace-nowrap bg-white border border-[#EDE8E1] text-[#163328] px-3 py-1.5 rounded-full text-[12px] font-bold"
            >
              <span className="relative">
                <span className="material-symbols-outlined text-[16px]">notifications</span>
                {unreadCount > 0 ? (
                  <span className="absolute -top-1.5 -right-2 min-w-[16px] h-4 px-1 rounded-full bg-[#E8843A] text-white text-[9px] font-bold flex items-center justify-center">
                    {unreadCount > 99 ? "99+" : unreadCount}
                  </span>
                ) : null}
              </span>
              Alerts
            </Link>
            <button
              onClick={() => setIsCreateOpen(true)}
              className="bg-[#E8843A] text-white px-3.5 py-1.5 rounded-full text-[12px] font-bold whitespace-nowrap"
            >
              + Post {postVerb}
            </button>
          </div>
        </header>

        {/* Feed Composer Strip */}
        <div className="bg-white rounded-2xl p-4 border border-[#EDE8E1] shadow-sm flex flex-col gap-3">
          <div className="flex items-center gap-3">
            {activePet?.profile_image_url ? (
              /* eslint-disable-next-line @next/next/no-img-element */
              <img
                src={activePet.profile_image_url}
                alt={petName}
                className="w-10 h-10 rounded-full object-cover border border-[#ede8e1]"
              />
            ) : (
              <div className="w-10 h-10 rounded-full bg-[#f8f3ed] flex items-center justify-center border border-[#ede8e1] shrink-0">
                <span className="material-symbols-outlined text-[#E8843A] text-[18px]">
                  pets
                </span>
              </div>
            )}
            <input
              type="text"
              readOnly
              onClick={() => setIsCreateOpen(true)}
              placeholder={`What's ${petName} up to today?`}
              className="flex-1 bg-[#FDF8F2] border border-[#ede8e1] rounded-xl px-4 py-2 text-[14px] text-[#163328] cursor-pointer hover:border-[#E8843A] transition-colors outline-none placeholder:text-[#887366]"
            />
          </div>

          <div className="flex flex-wrap items-center gap-x-3 gap-y-2 pt-2 border-t border-[#ede8e1]/60">
            <div className="flex items-center gap-3 min-w-0">
              <button
                onClick={() => setIsCreateOpen(true)}
                className="flex items-center gap-1 shrink-0 whitespace-nowrap text-[13px] text-[#554338] hover:text-[#163328] transition-colors"
              >
                <span className="material-symbols-outlined text-[18px] text-[#E8843A]">
                  image
                </span>
                <span className="font-medium">Photo</span>
              </button>
              <button
                onClick={() => setIsCreateOpen(true)}
                className="flex items-center gap-1 shrink-0 whitespace-nowrap text-[13px] text-[#554338] hover:text-[#163328] transition-colors"
              >
                <span className="material-symbols-outlined text-[18px] text-[#2d4a3e]">
                  quiz
                </span>
                <span className="font-medium">Question</span>
              </button>
              <button
                onClick={() => setIsCreateOpen(true)}
                className="flex items-center gap-1 shrink-0 whitespace-nowrap text-[13px] text-[#554338] hover:text-[#163328] transition-colors"
              >
                <span className="material-symbols-outlined text-[18px] text-[#974900]">
                  lightbulb
                </span>
                <span className="font-medium">Tip</span>
              </button>
            </div>

            <button
              onClick={() => setIsCreateOpen(true)}
              className="ml-auto shrink-0 whitespace-nowrap bg-[#E8843A] text-white text-[13px] font-bold px-4 py-1.5 rounded-full hover:bg-[#974900] transition-colors shadow-sm"
              style={{ fontFamily: "Outfit, sans-serif" }}
            >
              Post {postVerb}
            </button>
          </div>
        </div>

        {/* Mobile / Tablet Horizontal Trending #Tags Strip (hidden on desktop where RightSidebar shows) */}
        {trendingHashtags.length > 0 && (
          <div className="lg:hidden flex items-center gap-2 overflow-x-auto pb-1 -my-1 no-scrollbar">
            <span
              className="shrink-0 inline-flex items-center gap-1 text-[11px] font-bold uppercase tracking-wider text-[#2d4a3e] pr-1"
              style={{ fontFamily: "Outfit, sans-serif" }}
            >
              <span className="material-symbols-outlined text-[15px] text-[#E8843A]">
                local_fire_department
              </span>
              Trending
            </span>
            {trendingHashtags.slice(0, 5).map((tag) => {
              const slug = normalizeHashtagSlug(tag.name);
              if (!slug) return null;
              const isActive = activeHashtagSlug === slug;
              const href = isActive
                ? "/feed"
                : `/feed?hashtag=${encodeURIComponent(slug)}`;
              return (
                <Link
                  key={tag.name}
                  href={href}
                  className={`shrink-0 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-[12px] font-semibold border transition-colors ${
                    isActive
                      ? "bg-[#E8843A] text-white border-[#E8843A] shadow-2xs"
                      : "bg-white text-[#E8843A] border-[#EDE8E1] hover:bg-[#fef9f3]"
                  }`}
                >
                  <span>{tag.name.startsWith("#") ? tag.name : `#${tag.name}`}</span>
                  {tag.usage_count > 0 ? (
                    <span
                      className={`text-[10px] font-bold px-1.5 rounded-full ${
                        isActive
                          ? "bg-white/20 text-white"
                          : "bg-[#f8f3ed] text-[#887366]"
                      }`}
                    >
                      {tag.usage_count}
                    </span>
                  ) : null}
                </Link>
              );
            })}
          </div>
        )}

        {/* Active Hashtag Filter Banner */}
        {activeHashtagSlug && (
          <div className="bg-[#fef9f3] border border-[#f2dec9] rounded-2xl px-4 py-2.5 flex items-center justify-between gap-3">
            <div className="flex items-center gap-2 min-w-0">
              <span className="material-symbols-outlined text-[18px] text-[#E8843A] shrink-0">
                tag
              </span>
              <p className="text-[13px] text-[#163328] truncate">
                Showing posts tagged{" "}
                <strong className="text-[#E8843A] font-bold">
                  #{activeHashtagSlug}
                </strong>
              </p>
            </div>
            <Link
              href="/feed"
              className="shrink-0 inline-flex items-center gap-1 text-[12px] font-bold text-[#554338] hover:text-[#163328] bg-white border border-[#EDE8E1] px-3 py-1 rounded-full transition-colors"
            >
              <span>Clear</span>
              <span className="material-symbols-outlined text-[14px]">close</span>
            </Link>
          </div>
        )}

        {/* Feed Posts List */}
        {loading ? (
          <FeedListSkeleton />
        ) : posts.length === 0 ? (
          <div className="bg-white rounded-2xl p-8 border border-[#EDE8E1] text-center flex flex-col items-center gap-4 shadow-sm">
            <div className="w-16 h-16 rounded-full bg-[#f8f3ed] flex items-center justify-center text-[#E8843A]">
              <span className="material-symbols-outlined text-[32px]">
                {activeHashtagSlug ? "tag" : "pets"}
              </span>
            </div>
            <div>
              <h3
                className="font-bold text-[18px] text-[#163328]"
                style={{ fontFamily: "Outfit, sans-serif" }}
              >
                {activeHashtagSlug
                  ? `No posts with #${activeHashtagSlug} yet`
                  : "The Yard is quiet right now 🐾"}
              </h3>
              <p className="text-[14px] text-[#554338] mt-1 max-w-[340px] mx-auto leading-relaxed">
                {activeHashtagSlug
                  ? `Be the first pet to share a ${postVerbLower} using #${activeHashtagSlug}, or clear the filter to browse all posts.`
                  : `Be the first pet in your pack to post a ${postVerbLower}, ask a question, or share a photo!`}
              </p>
            </div>
            {activeHashtagSlug ? (
              <div className="flex flex-wrap items-center justify-center gap-2.5 mt-1">
                <Link
                  href="/feed"
                  className="bg-white border border-[#EDE8E1] text-[#163328] text-[13px] font-bold px-5 py-2.5 rounded-full hover:bg-[#f8f3ed] transition-colors"
                >
                  View All Posts
                </Link>
                <button
                  onClick={() => setIsCreateOpen(true)}
                  className="bg-[#E8843A] text-white text-[13px] font-bold px-5 py-2.5 rounded-full hover:bg-[#974900] transition-colors shadow-sm"
                  style={{ fontFamily: "Outfit, sans-serif" }}
                >
                  + Post with #{activeHashtagSlug}
                </button>
              </div>
            ) : (
              <button
                onClick={() => setIsCreateOpen(true)}
                className="mt-2 bg-[#E8843A] text-white text-[14px] font-bold px-6 py-2.5 rounded-full hover:bg-[#974900] transition-all shadow-md hover:scale-[1.02] active:scale-[0.98]"
                style={{ fontFamily: "Outfit, sans-serif" }}
              >
                + Post First {postVerb}
              </button>
            )}
          </div>
        ) : (
          <div className="flex flex-col gap-6">
            {posts.map((post) => (
              <PostCard
                key={post.id}
                post={post}
                onReport={(postId) => setReportingPostId(postId)}
                onDelete={(deletedId) => {
                  setPosts((prev) => prev.filter((item) => item.id !== deletedId));
                }}
                onPatch={(postId, patch) => {
                  setPosts((prev) =>
                    prev.map((item) =>
                      item.id === postId ? { ...item, ...patch } : item,
                    ),
                  );
                }}
              />
            ))}
            <div ref={sentinelRef} className="h-8" />
            {loadingMore ? (
              <p className="text-center text-[13px] text-[#887366] py-2">
                Loading more posts…
              </p>
            ) : null}
          </div>
        )}
      </main>

      {/* Right Sidebar (Desktop) */}
      <RightSidebar />

      {/* Modals */}
      <CreatePostModal
        isOpen={isCreateOpen}
        onClose={() => setIsCreateOpen(false)}
        onSuccess={handlePostCreated}
        communities={communities}
      />

      <ReportPostModal
        postId={reportingPostId}
        isOpen={!!reportingPostId}
        onClose={() => setReportingPostId(null)}
      />
    </div>
  );
}

export default function FeedPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-[#FDF8F2]" />}>
      <FeedPageContent />
    </Suspense>
  );
}
