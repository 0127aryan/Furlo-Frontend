"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { AppSidebar } from "@/components/feed/AppSidebar";
import { RightSidebar } from "@/components/feed/RightSidebar";
import { PostCard, Post } from "@/components/feed/PostCard";
import { PostCardSkeleton } from "@/components/skeletons";
import { ReportPostModal } from "@/components/feed/ReportPostModal";
import { useAuthStore } from "@/store/useAuthStore";
import { apiFetch } from "@/lib/api";

type LoadedPost = Post & { status?: string };

export default function PostPage() {
  const params = useParams();
  const postId = String(params?.id || "");
  const { activePet } = useAuthStore();
  const [post, setPost] = useState<LoadedPost | null>(null);
  const [loading, setLoading] = useState(true);
  const [missing, setMissing] = useState(false);
  const [reportingPostId, setReportingPostId] = useState<string | null>(null);

  useEffect(() => {
    if (!postId) return;
    let cancelled = false;
    setLoading(true);
    const petQuery = activePet?.id ? `?petId=${activePet.id}` : "";
    apiFetch<{ post: LoadedPost }>(`/posts/single/${postId}${petQuery}`)
      .then((data) => {
        if (cancelled) return;
        const next = data?.post;
        if (!next || next.status === "deleted" || next.status === "removed_by_admin") {
          setPost(null);
          setMissing(true);
          return;
        }
        setPost(next);
        setMissing(false);
      })
      .catch(() => {
        if (!cancelled) {
          setPost(null);
          setMissing(true);
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [postId, activePet?.id]);

  return (
    <div
      className="min-h-screen flex"
      style={{ background: "#FDF8F2", fontFamily: "Plus Jakarta Sans, sans-serif" }}
    >
      <AppSidebar />
      <main className="flex-1 max-w-[640px] px-4 md:px-6 pt-6 pb-24 mx-auto w-full flex flex-col gap-6">
        <Link href="/feed" className="text-[13px] font-bold text-[#554338] hover:text-[#163328] w-fit">
          Back to the Yard
        </Link>
        {loading ? (
          <PostCardSkeleton />
        ) : missing || !post ? (
          <div className="bg-white rounded-2xl p-8 border border-[#EDE8E1] text-center">
            <h1 className="font-bold text-[18px] text-[#163328]" style={{ fontFamily: "Outfit, sans-serif" }}>
              This post is no longer available
            </h1>
          </div>
        ) : (
          <PostCard
            post={post}
            onReport={setReportingPostId}
            onDelete={() => {
              setPost(null);
              setMissing(true);
            }}
            onPatch={(_postId, patch) => setPost((prev) => (prev ? { ...prev, ...patch } : prev))}
          />
        )}
      </main>
      <RightSidebar />
      <ReportPostModal
        postId={reportingPostId}
        isOpen={!!reportingPostId}
        onClose={() => setReportingPostId(null)}
      />
    </div>
  );
}
