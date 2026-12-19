"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AppSidebar } from "@/components/feed/AppSidebar";
import { RightSidebar } from "@/components/feed/RightSidebar";
import { PostCard, Post } from "@/components/feed/PostCard";
import { FeedListSkeleton } from "@/components/skeletons";
import { ReportPostModal } from "@/components/feed/ReportPostModal";
import { ProfileMenuSheet } from "@/components/nav/ProfileMenuSheet";
import { useAuthStore } from "@/store/useAuthStore";
import { apiFetch } from "@/lib/api";
import { applyFeedCounts, applyPostRowCounts, subscribeYardFeed } from "@/lib/subscribeYardFeed";
import { subscribePetBadges } from "@/lib/subscribePetBadges";
import { appendUniqueById, prependUniqueById, PAGE_SIZE } from "@/lib/pagination";

export default function SavedBarksPage() {
  const router = useRouter();
  const { activePet } = useAuthStore();
  const petIdRef = useRef(activePet?.id);
  petIdRef.current = activePet?.id;

  const [posts, setPosts] = useState<Post[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [reportingPostId, setReportingPostId] = useState<string | null>(null);
  const [menuOpen, setMenuOpen] = useState(false);

  const pageRef = useRef(1);
  const hasMoreRef = useRef(true);
  const loadingMoreRef = useRef(false);
  const sentinelRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    let cancelled = false;
    const petQuery = activePet?.id ? `&petId=${activePet.id}` : "";
    setLoading(true);
    pageRef.current = 1;

    apiFetch<{ posts?: Post[]; hasMore?: boolean }>(
      `/posts/saved?page=1&limit=${PAGE_SIZE}${petQuery}`
    )
      .then((data) => {
        if (!cancelled && data && Array.isArray(data.posts)) {
          setPosts(data.posts);
          hasMoreRef.current = Boolean(data.hasMore);
        }
      })
      .catch((err) => {
        if (!cancelled) console.error("[SavedBarksPage] Error fetching saved posts:", err);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [activePet?.id]);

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
        apiFetch<{ posts?: Post[]; hasMore?: boolean }>(
          `/posts/saved?page=${nextPage}&limit=${PAGE_SIZE}${petQuery}`
        )
          .then((data) => {
            if (Array.isArray(data?.posts)) {
              setPosts((prev) => appendUniqueById(prev, data.posts!));
              pageRef.current = nextPage;
              hasMoreRef.current = Boolean(data.hasMore);
            }
          })
          .finally(() => {
            loadingMoreRef.current = false;
            setLoadingMore(false);
          });
      },
      { rootMargin: "200px" }
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, [loading, posts.length]);

  useEffect(() => {
    const unsubFeed = subscribeYardFeed({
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
            : post
        )
      );
    });

    return () => {
      unsubFeed();
      unsubBadges();
    };
  }, []);

  return (
    <div
      className="min-h-screen flex"
      style={{
        background: "#FDF8F2",
        fontFamily: "Plus Jakarta Sans, sans-serif",
      }}
    >
      <AppSidebar />

      <main className="flex-1 min-w-0 max-w-[640px] px-4 md:px-6 pt-6 pb-24 mx-auto w-full flex flex-col gap-6">
        {/* Mobile Header */}
        <header className="flex md:hidden items-center justify-between py-2 border-b border-[#ede8e1]">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => router.back()}
              aria-label="Go back"
              className="w-9 h-9 rounded-full flex items-center justify-center hover:bg-[#f8f3ed] text-[#163328]"
            >
              <span className="material-symbols-outlined text-[20px]">arrow_back</span>
            </button>
            <h1
              className="text-[20px] font-bold text-[#163328]"
              style={{ fontFamily: "Outfit, sans-serif" }}
            >
              Saved Barks
            </h1>
          </div>
          <button
            type="button"
            onClick={() => setMenuOpen(true)}
            aria-label="Open menu"
            className="w-9 h-9 rounded-full flex items-center justify-center hover:bg-[#f8f3ed] text-[#163328]"
          >
            <span className="material-symbols-outlined text-[22px]">menu</span>
          </button>
        </header>

        {/* Page Intro Banner */}
        <div className="bg-white rounded-2xl p-5 border border-[#EDE8E1] shadow-sm flex items-center gap-3.5">
          <div className="w-11 h-11 rounded-full bg-[#f8f3ed] flex items-center justify-center text-[#E8843A] shrink-0 border border-[#ede8e1]">
            <span
              className="material-symbols-outlined text-[22px]"
              style={{ fontVariationSettings: "'FILL' 1" }}
            >
              bookmark
            </span>
          </div>
          <div className="min-w-0">
            <h2
              className="font-bold text-[18px] text-[#163328] leading-tight"
              style={{ fontFamily: "Outfit, sans-serif" }}
            >
              Saved Barks
            </h2>
            <p className="text-[13px] text-[#887366] mt-0.5">
              Only you can see the barks, tips, and Q&A questions you have saved.
            </p>
          </div>
        </div>

        {/* Saved Posts List */}
        {loading ? (
          <FeedListSkeleton />
        ) : posts.length === 0 ? (
          <div className="bg-white rounded-2xl p-8 border border-[#EDE8E1] text-center flex flex-col items-center gap-4 shadow-sm">
            <div className="w-16 h-16 rounded-full bg-[#f8f3ed] flex items-center justify-center text-[#E8843A]">
              <span className="material-symbols-outlined text-[32px]">bookmark</span>
            </div>
            <div>
              <h3
                className="font-bold text-[18px] text-[#163328]"
                style={{ fontFamily: "Outfit, sans-serif" }}
              >
                No saved barks yet
              </h3>
              <p className="text-[14px] text-[#554338] mt-1 max-w-[340px] mx-auto leading-relaxed">
                Tap the bookmark icon next to the menu on any bark or Q&A question to save it here for later.
              </p>
            </div>
            <Link
              href="/feed"
              className="mt-2 bg-[#E8843A] text-white text-[14px] font-bold px-6 py-2.5 rounded-full hover:bg-[#974900] transition-all shadow-md hover:scale-[1.02] active:scale-[0.98]"
              style={{ fontFamily: "Outfit, sans-serif" }}
            >
              Explore The Yard
            </Link>
          </div>
        ) : (
          <div className="flex flex-col gap-6">
            {posts.map((post) => (
              <div
                key={post.id}
                onClick={
                  post.post_type === "question"
                    ? () => router.push(`/qa/${post.id}`)
                    : undefined
                }
                className={post.post_type === "question" ? "cursor-pointer" : undefined}
              >
                <PostCard
                  post={post}
                  onReport={(postId) => setReportingPostId(postId)}
                  onDelete={(deletedId) => {
                    setPosts((prev) => prev.filter((item) => item.id !== deletedId));
                  }}
                  onPatch={(postId, patch) => {
                    setPosts((prev) =>
                      prev.map((item) =>
                        item.id === postId ? { ...item, ...patch } : item
                      )
                    );
                  }}
                  onSavedChange={(postId, saved, snapshot) => {
                    if (!saved) {
                      setPosts((prev) => prev.filter((item) => item.id !== postId));
                    } else {
                      setPosts((prev) => prependUniqueById(prev, snapshot));
                    }
                  }}
                />
              </div>
            ))}
            <div ref={sentinelRef} className="h-8" />
            {loadingMore ? (
              <p className="text-center text-[13px] text-[#887366] py-2">
                Loading more saved barks…
              </p>
            ) : null}
          </div>
        )}
      </main>

      <RightSidebar />

      <ReportPostModal
        postId={reportingPostId}
        isOpen={!!reportingPostId}
        onClose={() => setReportingPostId(null)}
      />

      <ProfileMenuSheet open={menuOpen} onClose={() => setMenuOpen(false)} />
    </div>
  );
}
