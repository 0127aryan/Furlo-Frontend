"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ListRowsSkeleton } from "@/components/skeletons";
import { apiFetch } from "@/lib/api";
import { useAuthStore } from "@/store/useAuthStore";
import { toast } from "@/lib/toast";
import { getCommentVerb, getCommentVerbPlural } from "@/lib/petVerbMap";
import { HASHTAGS_UPDATED_EVENT, parseCaptionSegments } from "@/lib/hashtags";

export interface Post {
  id: string;
  caption: string;
  post_type: "regular" | "question" | "advice" | "meme";
  topic_category?: string;
  is_solved?: boolean;
  accepted_answer_id?: string;
  accepted_answer?: {
    id: string;
    content: string;
    created_at: string;
    pets?: {
      name: string;
      username: string;
      profile_image_url: string;
    };
  };
  location_city?: string;
  like_count: number;
  comment_count: number;
  hasLiked?: boolean;
  hasSaved?: boolean;
  created_at: string;
  pets?: {
    id: string;
    name: string;
    username: string;
    breed: string;
    species?: string;
    pet_type?: string;
    city: string;
    profile_image_url: string;
    is_verified?: boolean;
    is_founding_pet?: boolean;
  };
  communities?: {
    id: string;
    name: string;
    slug: string;
  };
  media?: {
    id: string;
    media_url: string;
    display_order: number;
  }[];
}

interface CommentItem {
  id: string;
  content: string;
  created_at: string;
  pets?: {
    id: string;
    name: string;
    username: string;
    profile_image_url: string;
  };
}

interface PostCardProps {
  post: Post;
  onReport: (postId: string) => void;
  onDelete?: (postId: string) => void;
  isOwner?: boolean;
  onPatch?: (
    postId: string,
    patch: Partial<Pick<Post, "like_count" | "comment_count" | "hasLiked" | "hasSaved">>,
  ) => void;
  onSavedChange?: (postId: string, saved: boolean, post: Post) => void;
}

export function PostCard({
  post,
  onReport,
  onDelete,
  isOwner,
  onPatch,
  onSavedChange,
}: PostCardProps) {
  const { activePet, user } = useAuthStore();

  const petSpecies = post.pets?.species || post.pets?.pet_type;
  const hasLiked = !!post.hasLiked;
  const [localSaved, setLocalSaved] = useState<boolean | null>(null);
  useEffect(() => {
    setLocalSaved(null);
  }, [post.id, post.hasSaved]);
  const hasSaved = localSaved !== null ? localSaved : !!post.hasSaved;
  const likeCount = post.like_count || 0;
  const [showMenu, setShowMenu] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const canDelete = Boolean(
    isOwner ||
    (activePet?.id && post.pets?.id && activePet.id === post.pets.id)
  );

  const handleDeletePost = async () => {
    if (!window.confirm("Are you sure you want to delete this bark?")) return;
    setDeleting(true);
    try {
      await apiFetch(`/posts/${post.id}`, { method: "DELETE" });
      if (typeof window !== "undefined") {
        window.dispatchEvent(new CustomEvent(HASHTAGS_UPDATED_EVENT));
      }
      if (onDelete) onDelete(post.id);
    } catch (err) {
      console.error("[PostCard] Delete error:", err);
    } finally {
      setDeleting(false);
      setShowMenu(false);
    }
  };

  // Media carousel state
  const [currentMediaIndex, setCurrentMediaIndex] = useState(0);
  const [mediaAspectRatio, setMediaAspectRatio] = useState<number | null>(null);

  const handleMediaLoad = (
    e: React.SyntheticEvent<HTMLImageElement, Event>,
  ) => {
    const { naturalWidth, naturalHeight } = e.currentTarget;
    if (naturalWidth && naturalHeight) {
      const ratio = naturalWidth / naturalHeight;
      if (post.media && post.media.length === 1) {
        // Single image: use exact natural aspect ratio for edge-to-edge fit
        setMediaAspectRatio(ratio);
      } else {
        // Multi-image carousel: clamp aspect ratio between 0.75 and 1.91
        const clampedRatio = Math.max(0.75, Math.min(1.91, ratio));
        setMediaAspectRatio((prev) =>
          prev ? Math.min(prev, clampedRatio) : clampedRatio,
        );
      }
    }
  };

  // Comments state
  const [showComments, setShowComments] = useState(false);
  const [comments, setComments] = useState<CommentItem[]>([]);
  const [commentInput, setCommentInput] = useState("");
  const [loadingComments, setLoadingComments] = useState(false);
  const [submittingComment, setSubmittingComment] = useState(false);

  const commentCount = Math.max(post.comment_count || 0, comments.length);
  const verbSingular = post.post_type === "question" ? "Answer" : getCommentVerb(petSpecies);
  const verbPlural = post.post_type === "question"
    ? commentCount === 1
      ? "Answer"
      : "Answers"
    : getCommentVerbPlural(petSpecies, commentCount);

  const patch = (
    next: Partial<Pick<Post, "like_count" | "comment_count" | "hasLiked" | "hasSaved">>,
  ) => {
    onPatch?.(post.id, next);
  };

  const handleToggleSave = async (e: React.MouseEvent) => {
    e.stopPropagation();
    if (!user?.id && !activePet?.id) {
      toast.error("Please sign in to save barks 🐾");
      return;
    }

    const prevSaved = hasSaved;
    const nextSaved = !prevSaved;
    setLocalSaved(nextSaved);
    patch({ hasSaved: nextSaved });
    onSavedChange?.(post.id, nextSaved, { ...post, hasSaved: nextSaved });

    try {
      const data = await apiFetch<{ hasSaved: boolean }>(`/posts/${post.id}/save`, {
        method: nextSaved ? "POST" : "DELETE",
      });
      const resolved = typeof data?.hasSaved === "boolean" ? data.hasSaved : nextSaved;
      setLocalSaved(resolved);
      patch({ hasSaved: resolved });
    } catch (err: any) {
      setLocalSaved(prevSaved);
      patch({ hasSaved: prevSaved });
      onSavedChange?.(post.id, prevSaved, { ...post, hasSaved: prevSaved });
      toast.error(err?.message || "Failed to update saved bark");
    }
  };

  const handleToggleLike = async () => {
    if (!activePet?.id) {
      toast.error("Please log in with a pet profile to give treats 🐾");
      return;
    }

    const prevLiked = hasLiked;
    const prevCount = likeCount;

    patch({
      hasLiked: !prevLiked,
      like_count: prevLiked ? Math.max(0, prevCount - 1) : prevCount + 1,
    });

    try {
      const data = await apiFetch(`/posts/${post.id}/like`, {
        method: "POST",
        json: { petId: activePet.id },
      });
      if (data) {
        patch({ hasLiked: data.hasLiked, like_count: data.likeCount });
      }
    } catch (err: any) {
      toast.error(err?.message || "Failed to update treat. Please log in again 🐾");
      patch({ hasLiked: prevLiked, like_count: prevCount });
    }
  };

  const handleToggleComments = async () => {
    const nextState = !showComments;
    setShowComments(nextState);

    if (nextState && comments.length === 0) {
      setLoadingComments(true);
      try {
        const data = await apiFetch(`/posts/${post.id}/comments`);
        if (data && data.comments) {
          setComments(data.comments);
          patch({ comment_count: data.comments.length });
        }
      } catch (err) {
        console.error("[PostCard] Error fetching comments:", err);
      } finally {
        setLoadingComments(false);
      }
    }
  };

  const handleAddComment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!commentInput.trim() || !activePet?.id || submittingComment) return;

    setSubmittingComment(true);
    const content = commentInput;

    try {
      const data = await apiFetch(`/posts/${post.id}/comments`, {
        method: "POST",
        json: {
          petId: activePet.id,
          content,
        },
      });

      if (data && data.comment) {
        setComments((prev) => [...prev, data.comment]);
        patch({
          comment_count:
            data.commentCount ??
            Math.max(post.comment_count || 0, comments.length) + 1,
        });
        setCommentInput("");
      }
    } catch (err: any) {
      console.error("[PostCard] Error posting comment:", err);
      toast.error(err?.message || "Failed to post comment");
    } finally {
      setSubmittingComment(false);
    }
  };

  const handleCopyLink = async () => {
    const url = `${window.location.origin}/post/${post.id}`;
    const name = post.pets?.name || "Pet";
    const text = post.caption?.trim()
      ? `${name}: ${post.caption.trim()}`
      : `Check out ${name} on Furlo`;
    setShowMenu(false);

    try {
      if (typeof navigator.share === "function") {
        await navigator.share({ title: `${name} on Furlo`, text, url });
        return;
      }
    } catch (err) {
      if (err instanceof DOMException && err.name === "AbortError") return;
    }

    try {
      if (!navigator.clipboard?.writeText) {
        throw new Error("Clipboard unavailable");
      }
      await navigator.clipboard.writeText(url);
      toast.success("Link copied");
    } catch {
      toast.error("Could not share this post");
    }
  };

  const authorName = post.pets?.name || "Pet";
  const authorHandle = post.pets?.username ? `@${post.pets.username}` : "";
  const rawAvatar = post.pets?.profile_image_url || "";
  const authorAvatar = rawAvatar.includes("images.unsplash.com")
    ? ""
    : rawAvatar;
  const communityName = post.communities?.name;

  const formatTime = (iso: string) => {
    try {
      const diff = Math.floor((Date.now() - new Date(iso).getTime()) / 1000);
      if (diff < 60) return "Just now";
      if (diff < 3600) return `${Math.floor(diff / 60)}m`;
      if (diff < 86400) return `${Math.floor(diff / 3600)}h`;
      return `${Math.floor(diff / 86400)}d`;
    } catch {
      return "";
    }
  };

  return (
    <article
      className="bg-white rounded-2xl border border-[#EDE8E1] shadow-sm relative transition-all hover:-translate-y-0.5 duration-200"
      style={{ fontFamily: "Plus Jakarta Sans, sans-serif" }}
    >
      {/* Header */}
      <div className="p-4 flex flex-col gap-2.5 relative z-10">
        <div className="flex items-start justify-between gap-2">
        <Link
          href={post.pets?.username ? `/pet/${post.pets.username}` : post.pets?.id ? `/pet/${post.pets.id}` : '#'}
          className="flex items-center gap-3 min-w-0 flex-1 group/author hover:opacity-90 transition-opacity"
        >
          {authorAvatar ? (
            /* eslint-disable-next-line @next/next/no-img-element */
            <img
              src={authorAvatar}
              alt={authorName}
              className="w-10 h-10 rounded-full object-cover border border-[#ede8e1] shrink-0"
            />
          ) : (
            <div className="w-10 h-10 rounded-full bg-[#f8f3ed] flex items-center justify-center border border-[#ede8e1] shrink-0">
              <span className="material-symbols-outlined text-[#E8843A] text-[18px]">
                pets
              </span>
            </div>
          )}
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-x-1 gap-y-0.5">
              <h4
                className="font-bold text-[16px] text-[#163328] group-hover/author:text-[#E8843A] transition-colors leading-tight min-w-0 max-w-full truncate"
                style={{ fontFamily: "Outfit, sans-serif" }}
              >
                {authorName}
              </h4>
              {post.pets?.is_founding_pet && (
                <span className="text-[14px] leading-none shrink-0" title="Founding Pet 👑">
                  👑
                </span>
              )}
              {post.pets?.is_verified && (
                <span
                  className="material-symbols-outlined text-[#15803D] text-[15px] shrink-0"
                  style={{ fontVariationSettings: "'FILL' 1" }}
                  title="Verified Paw"
                >
                  verified
                </span>
              )}
              {communityName && (
                <span className="text-[12px] text-[#887366] font-medium min-w-0 truncate">
                  in <strong className="text-[#2d4a3e]">{communityName}</strong>
                </span>
              )}
            </div>
            <p className="text-[12px] text-[#887366] truncate">
              {authorHandle} • {formatTime(post.created_at)}
            </p>
          </div>
        </Link>

        {/* Save & 3-dots Menu */}
        <div className="flex items-center gap-0.5 shrink-0" onClick={(e) => e.stopPropagation()}>
          <button
            type="button"
            onClick={handleToggleSave}
            aria-label={hasSaved ? "Remove from saved barks" : "Save bark"}
            title={hasSaved ? "Saved" : "Save bark"}
            className={`p-1.5 rounded-full transition-colors ${
              hasSaved
                ? "text-[#E8843A] hover:bg-[#f8f3ed]"
                : "text-[#887366] hover:bg-[#f6f9ff] hover:text-[#163328]"
            }`}
          >
            <span
              className="material-symbols-outlined text-[20px] block"
              style={{
                fontVariationSettings: hasSaved ? "'FILL' 1" : "'FILL' 0",
              }}
            >
              bookmark
            </span>
          </button>

          <div className="relative">
            <button
              type="button"
              onClick={() => setShowMenu(!showMenu)}
              aria-label="More options"
              className="text-[#887366] hover:bg-[#f6f9ff] p-1.5 rounded-full transition-colors"
            >
              <span className="material-symbols-outlined text-[20px] block">
                more_horiz
              </span>
            </button>

            {showMenu && (
              <>
                <div
                  className="fixed inset-0 z-30"
                  onClick={() => setShowMenu(false)}
                />
                <div className="absolute right-0 top-9 w-48 bg-white rounded-2xl shadow-2xl border border-[#EDE8E1] p-1.5 z-40 text-[13px] space-y-0.5">
                  <button
                    onClick={handleCopyLink}
                    className="w-full text-left px-3.5 py-2 hover:bg-[#f8f3ed] rounded-xl flex items-center gap-2 text-[#424844] font-medium transition-colors"
                  >
                    <span className="material-symbols-outlined text-[18px]">
                      link
                    </span>
                    <span>Copy Link</span>
                  </button>

                  <button
                    onClick={() => {
                      setShowMenu(false);
                      onReport(post.id);
                    }}
                    className="w-full text-left px-3.5 py-2 hover:bg-[#ffdad6]/40 rounded-xl flex items-center gap-2 text-[#974900] font-medium transition-colors"
                  >
                    <span className="material-symbols-outlined text-[18px]">
                      flag
                    </span>
                    <span>Report Post</span>
                  </button>

                  {canDelete && (
                    <button
                      onClick={handleDeletePost}
                      disabled={deleting}
                      className="w-full text-left px-3.5 py-2 hover:bg-[#ffdad6] rounded-xl flex items-center gap-2 text-[#ba1a1a] font-bold border-t border-[#EDE8E1] mt-1 pt-1.5 transition-colors disabled:opacity-50"
                    >
                      <span className="material-symbols-outlined text-[18px]">
                        delete
                      </span>
                      <span>{deleting ? "Deleting..." : "Delete Bark"}</span>
                    </button>
                  )}
                </div>
              </>
            )}
          </div>
        </div>
        </div>

        {post.post_type === "question" && (
          <div className="flex flex-wrap items-center gap-1.5">
            {post.topic_category && (
              <span className="inline-flex items-center gap-1 max-w-full bg-[#F8F3ED] text-[#163328] px-2.5 py-0.5 rounded-full text-[11px] font-bold">
                <span className="truncate">🐾 {post.topic_category}</span>
              </span>
            )}
            {post.is_solved ? (
              <span className="shrink-0 bg-[#E4F5EB] text-[#1E7745] font-bold text-[12px] px-3 py-1 rounded-full flex items-center gap-1">
                <span className="material-symbols-outlined text-[14px]" style={{ fontVariationSettings: "'FILL' 1" }}>check_circle</span>
                <span>Solved</span>
              </span>
            ) : (
              <span className="shrink-0 bg-[#FFDBC7] text-[#974900] font-bold text-[12px] px-3 py-1 rounded-full flex items-center gap-1">
                <span>Question</span>
                <span className="font-bold text-[13px]">?</span>
              </span>
            )}
          </div>
        )}
      </div>

      {/* Media Carousel (Instagram-style Adaptive Sizing) */}
      {post.media && post.media.length > 0 && (
        <div
          className={`w-full relative overflow-hidden group flex items-center justify-center transition-all duration-300 ${
            post.media.length > 1 ? "bg-[#0d1110]" : "bg-transparent"
          }`}
          style={{
            aspectRatio: mediaAspectRatio ? `${mediaAspectRatio}` : undefined,
            maxHeight: "620px",
          }}
        >
          {/* Active Image */}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={
              post.media[Math.min(currentMediaIndex, post.media.length - 1)]
                ?.media_url
            }
            alt={`Post Attachment ${currentMediaIndex + 1}`}
            onLoad={handleMediaLoad}
            className={`w-full transition-all duration-300 select-none ${
              post.media.length === 1
                ? "h-auto object-cover max-h-[620px]"
                : "h-full object-contain"
            }`}
            onError={(e) => {
              e.currentTarget.style.display = "none";
            }}
          />

          {/* Multiple Photos Indicator Badge */}
          {post.media.length > 1 && (
            <div className="absolute top-3 right-3 bg-black/60 backdrop-blur-md text-white text-[12px] font-semibold px-2.5 py-1 rounded-full flex items-center gap-1.5 shadow-md">
              <span className="material-symbols-outlined text-[14px]">
                photo_library
              </span>
              <span>
                {currentMediaIndex + 1} / {post.media.length}
              </span>
            </div>
          )}

          {/* Left / Right Carousel Controls */}
          {post.media.length > 1 && (
            <>
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  setCurrentMediaIndex(
                    (prev) =>
                      (prev - 1 + post.media!.length) % post.media!.length,
                  );
                }}
                className="absolute left-3 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-black/50 hover:bg-black/80 text-white flex items-center justify-center transition-all opacity-90 group-hover:opacity-100 shadow-lg"
              >
                <span className="material-symbols-outlined text-[20px]">
                  chevron_left
                </span>
              </button>
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  setCurrentMediaIndex(
                    (prev) => (prev + 1) % post.media!.length,
                  );
                }}
                className="absolute right-3 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-black/50 hover:bg-black/80 text-white flex items-center justify-center transition-all opacity-90 group-hover:opacity-100 shadow-lg"
              >
                <span className="material-symbols-outlined text-[20px]">
                  chevron_right
                </span>
              </button>
            </>
          )}

          {/* Bottom Dot Indicators */}
          {post.media.length > 1 && (
            <div className="absolute bottom-3 left-1/2 -translate-x-1/2 flex items-center gap-1.5 bg-black/40 backdrop-blur-md px-3 py-1.5 rounded-full">
              {post.media.map((_, idx) => (
                <button
                  key={idx}
                  onClick={(e) => {
                    e.stopPropagation();
                    setCurrentMediaIndex(idx);
                  }}
                  className={`transition-all rounded-full ${
                    idx === currentMediaIndex
                      ? "w-2.5 h-2.5 bg-white scale-110"
                      : "w-1.5 h-1.5 bg-white/50 hover:bg-white/80"
                  }`}
                />
              ))}
            </div>
          )}
        </div>
      )}

      {/* Action Bar */}
      <div
        className="px-4 py-3 flex items-center gap-6 border-t border-[#ede8e1]/40"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          onClick={handleToggleLike}
          className={`flex items-center gap-1.5 font-bold text-[13px] transition-all group ${
            hasLiked ? "text-[#E8843A]" : "text-[#163328] hover:text-[#E8843A]"
          }`}
        >
          <span
            className="material-symbols-outlined text-[20px] group-hover:scale-125 transition-transform"
            style={{
              fontVariationSettings: hasLiked ? "'FILL' 1" : "'FILL' 0",
            }}
          >
            pets
          </span>
          <span>{likeCount} Treats</span>
        </button>

        <button
          onClick={handleToggleComments}
          className="flex items-center gap-1.5 font-bold text-[13px] text-[#163328] hover:text-[#E8843A] transition-colors group"
        >
          <span className="material-symbols-outlined text-[20px] group-hover:scale-125 transition-transform">
            chat_bubble
          </span>
          <span>
            {commentCount} {verbPlural}
          </span>
        </button>

        <button
          onClick={handleCopyLink}
          className="flex items-center gap-1.5 font-bold text-[13px] text-[#163328] hover:text-[#E8843A] transition-colors group ml-auto"
        >
          <span className="material-symbols-outlined text-[20px] group-hover:scale-125 transition-transform">
            share
          </span>
          <span>Share</span>
        </button>
      </div>

      {/* Caption */}
      {post.caption && (
        <div className="px-4 pb-3">
          <p className="text-[14px] text-[#163328] leading-relaxed whitespace-pre-line break-words">
            {parseCaptionSegments(post.caption).map((seg, idx) =>
              seg.type === "hashtag" && seg.tag ? (
                <Link
                  key={idx}
                  href={`/feed?hashtag=${encodeURIComponent(seg.tag)}`}
                  onClick={(e) => e.stopPropagation()}
                  className="text-[#E8843A] font-semibold hover:underline"
                >
                  {seg.value}
                </Link>
              ) : (
                <span key={idx}>{seg.value}</span>
              ),
            )}
          </p>
        </div>
      )}

      {/* Comments Section */}
      {showComments && (
        <div
          className="px-4 pb-4 pt-2 border-t border-[#ede8e1] bg-[#FFFBF7]/60 space-y-3"
          onClick={(e) => e.stopPropagation()}
        >
          {/* Add Comment Input */}
          <form onSubmit={handleAddComment} className="flex gap-2">
            {activePet?.profile_image_url ? (
              /* eslint-disable-next-line @next/next/no-img-element */
              <img
                src={activePet.profile_image_url}
                alt="Me"
                className="w-8 h-8 rounded-full object-cover border border-[#ede8e1]"
              />
            ) : (
              <div className="w-8 h-8 rounded-full bg-[#f8f3ed] flex items-center justify-center border border-[#ede8e1] shrink-0">
                <span className="material-symbols-outlined text-[#E8843A] text-[16px]">
                  pets
                </span>
              </div>
            )}
            <input
              type="text"
              value={commentInput}
              onChange={(e) => setCommentInput(e.target.value)}
              placeholder={`Add a ${verbSingular.toLowerCase()} as @${activePet?.username || activePet?.name || "your pet"}...`}
              className="flex-1 bg-[#fef9f3] border border-[#dbc1b3] rounded-full px-4 py-1.5 text-[13px] text-[#163328] focus:outline-none focus:ring-1 focus:ring-[#E8843A]"
            />
            <button
              type="submit"
              disabled={!commentInput.trim() || submittingComment}
              className="px-4 py-1.5 bg-[#2d4a3e] text-white rounded-full text-[12px] font-bold disabled:opacity-50"
            >
              {verbSingular}
            </button>
          </form>

          {/* Comments List */}
          {loadingComments ? (
            <ListRowsSkeleton count={2} />
          ) : comments.length === 0 ? (
            <p className="text-[12px] text-[#887366] text-center py-2">
              No {verbPlural.toLowerCase()} yet. Be the first to reply!
            </p>
          ) : (
            <div className="space-y-2.5 max-h-60 overflow-y-auto">
              {comments.map((c) => (
                <div key={c.id} className="flex gap-2.5 text-[13px]">
                  {c.pets?.profile_image_url ? (
                    /* eslint-disable-next-line @next/next/no-img-element */
                    <img
                      src={c.pets.profile_image_url}
                      alt={c.pets?.name || "Pet"}
                      className="w-7 h-7 rounded-full object-cover border border-[#ede8e1] shrink-0 mt-0.5"
                    />
                  ) : (
                    <div className="w-7 h-7 rounded-full bg-[#f8f3ed] flex items-center justify-center border border-[#ede8e1] shrink-0 mt-0.5">
                      <span className="material-symbols-outlined text-[#E8843A] text-[14px]">
                        pets
                      </span>
                    </div>
                  )}
                  <div className="bg-[#fef9f3] p-2.5 rounded-xl flex-1 border border-[#ede8e1]">
                    <p className="font-bold text-[#163328] text-[12px]">
                      {c.pets?.name || "Pet"}
                    </p>
                    <p className="text-[#554338] mt-0.5">{c.content}</p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </article>
  );
}
