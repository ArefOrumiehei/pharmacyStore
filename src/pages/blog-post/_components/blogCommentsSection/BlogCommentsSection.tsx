/* eslint-disable react-hooks/exhaustive-deps */
import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router";
import {
  IconLogin,
  IconSend,
  IconPencil,
  IconTrash,
  IconThumbUp,
  IconThumbDown,
  IconX,
  IconLoader2,
  IconStar,
} from "@tabler/icons-react";

import { useCommentStore } from "@/store/useCommentsStore";
import { useUserStore } from "@/store/account/useAccountStore";
import { useAuthStore } from "@/store/useAuthStore";
import type { IArticle } from "@/services/articleServices/articleServices";
import RatingStars from "@/pages/product/_components/ratingStars/RatingStars";
import { toPersianDigits } from "smart-persian-tools";
import ConfirmModal from "@/components/common/confirmModal/ConfirmModal";

// Extend article comment type with reaction fields.
type BlogComment = NonNullable<IArticle["comments"]>[number] & {
  userId?: number;
  likeCount?: number;
  dislikeCount?: number;
  likedByUserIds?: number[];
  dislikedByUserIds?: number[];
  rate?: number;
};

interface BlogCommentsSectionProps {
  articleId: number;
  initialComments: BlogComment[];
  onRefresh: () => Promise<void>;
}

export default function BlogCommentsSection({
  articleId,
  initialComments,
  onRefresh,
}: BlogCommentsSectionProps) {
  const {
    addNewComment,
    editExistingComment,
    likeExistingComment,
    dislikeExistingComment,
    deleteExistingComment,
  } = useCommentStore();

  const { user } = useUserStore();
  const { accessToken } = useAuthStore();

  const [comments, setComments] = useState<BlogComment[]>(initialComments);
  const [message, setMessage] = useState("");
  const [editingCommentId, setEditingCommentId] = useState<number | null>(null);
  const [editingRate, setEditingRate] = useState(0);
  const [pendingDeleteId, setPendingDeleteId] = useState<number | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [deleteTargetId, setDeleteTargetId] = useState<number | null>(null);

  const canManageComment = (comment: BlogComment) => {
    if (!accessToken || user?.id == null || comment.userId == null) {
      return false;
    }

    const currentUserId = Number(user.id);
    const commentUserId = Number(comment.userId);

    return (
      Number.isFinite(currentUserId) &&
      Number.isFinite(commentUserId) &&
      currentUserId === commentUserId
    );
  };

  // Sync comments with article data after refreshing.
  useEffect(() => {
    setComments(initialComments);
  }, [articleId, initialComments]);

  const handleSubmit = useCallback(async () => {
    const text = message.trim();

    if (submitting) return;

    setSubmitting(true);

    try {
      if (editingCommentId !== null) {
        await editExistingComment(editingCommentId, text, editingRate);
      } else {
        await addNewComment({
          message: text,
          recordId: articleId,
          type: 2,
          rate: editingRate,
        });
      }

      setMessage("");
      setEditingRate(0);
      setEditingCommentId(null);

      await onRefresh();
    } finally {
      setSubmitting(false);
    }
  }, [
    message,
    submitting,
    editingCommentId,
    editingRate,
    articleId,
    addNewComment,
    editExistingComment,
    onRefresh,
  ]);

  const handleEdit = useCallback(
    (comment: BlogComment) => {
      if (!canManageComment(comment)) return;

      setMessage(comment.message);
      setEditingRate(comment.rate ?? 0);
      setEditingCommentId(comment.id);
    },
    [accessToken, user?.id]
  );

  const handleCancelEdit = useCallback(() => {
    setMessage("");
    setEditingRate(0);
    setEditingCommentId(null);
  }, []);

  const handleLike = useCallback(
    async (commentId: number) => {
      if (!user?.id) return;

      const currentUserId = Number(user.id);

      setComments((prev) =>
        prev.map((comment) => {
          if (comment.id !== commentId) return comment;

          const likedIds = comment.likedByUserIds ?? [];
          const dislikedIds = comment.dislikedByUserIds ?? [];
          const isLiked = likedIds.includes(currentUserId);
          const isDisliked = dislikedIds.includes(currentUserId);

          return {
            ...comment,
            likeCount: Math.max(
              0,
              (comment.likeCount ?? 0) + (isLiked ? -1 : 1)
            ),
            dislikeCount: Math.max(
              0,
              (comment.dislikeCount ?? 0) - (isDisliked ? 1 : 0)
            ),
            likedByUserIds: isLiked
              ? likedIds.filter((id) => id !== currentUserId)
              : [...likedIds, currentUserId],
            dislikedByUserIds: dislikedIds.filter((id) => id !== currentUserId),
          };
        })
      );

      await likeExistingComment(commentId);
    },
    [user, likeExistingComment]
  );

  const handleDislike = useCallback(
    async (commentId: number) => {
      if (!user?.id) return;

      const currentUserId = Number(user.id);

      setComments((prev) =>
        prev.map((comment) => {
          if (comment.id !== commentId) return comment;

          const dislikedIds = comment.dislikedByUserIds ?? [];
          const likedIds = comment.likedByUserIds ?? [];
          const isDisliked = dislikedIds.includes(currentUserId);
          const isLiked = likedIds.includes(currentUserId);

          return {
            ...comment,
            dislikeCount: Math.max(
              0,
              (comment.dislikeCount ?? 0) + (isDisliked ? -1 : 1)
            ),
            likeCount: Math.max(
              0,
              (comment.likeCount ?? 0) - (isLiked ? 1 : 0)
            ),
            dislikedByUserIds: isDisliked
              ? dislikedIds.filter((id) => id !== currentUserId)
              : [...dislikedIds, currentUserId],
            likedByUserIds: likedIds.filter((id) => id !== currentUserId),
          };
        })
      );

      await dislikeExistingComment(commentId);
    },
    [user, dislikeExistingComment]
  );

  const handleDelete = useCallback(
    (commentId: number) => {
      const targetComment = comments.find(
        (comment) => comment.id === commentId
      );

      if (!targetComment || !canManageComment(targetComment)) return;

      setDeleteTargetId(commentId);
    },
    [comments, accessToken, user?.id]
  );

  const handleConfirmDelete = useCallback(async () => {
    if (deleteTargetId === null || pendingDeleteId !== null) return;

    const targetComment = comments.find(
      (comment) => comment.id === deleteTargetId
    );

    if (!targetComment || !canManageComment(targetComment)) {
      setDeleteTargetId(null);
      return;
    }

    setPendingDeleteId(deleteTargetId);

    try {
      await deleteExistingComment(deleteTargetId);

      setComments((prev) =>
        prev.filter((comment) => comment.id !== deleteTargetId)
      );

      if (editingCommentId === deleteTargetId) {
        handleCancelEdit();
      }

      setDeleteTargetId(null);

      await onRefresh();
    } finally {
      setPendingDeleteId(null);
    }
  }, [
    deleteTargetId,
    pendingDeleteId,
    comments,
    accessToken,
    user?.id,
    deleteExistingComment,
    editingCommentId,
    handleCancelEdit,
    onRefresh,
  ]);

  return (
    <section className="bg-white border border-blue-100 rounded-2xl p-4 sm:p-6 flex flex-col gap-5">
      {/* Header */}
      <div className="flex items-center justify-between gap-2">
        <h2 className="text-base font-bold text-blue-800 flex items-center gap-2">
          <span className="w-1 h-5 bg-blue-800 rounded-full" />
          نظرات
        </h2>

        <span className="text-xs text-gray-400">
          {toPersianDigits(comments.length)} نظر ثبت شده
        </span>
      </div>

      {/* Comment Form */}
      <div className="relative">
        <div
          className={`flex flex-col gap-3 ${
            !accessToken ? "pointer-events-none select-none blur-[2px]" : ""
          }`}
          aria-hidden={!accessToken}
          inert={!accessToken}
        >
          <div className="flex items-center justify-between gap-3 flex-wrap">
            <span className="text-xs text-gray-500">امتیاز شما:</span>
            <RatingStars rate={editingRate} setRate={setEditingRate} />
          </div>
          <textarea
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            placeholder="نظر خود را درباره این مقاله بنویسید..."
            rows={4}
            maxLength={2000}
            className="w-full resize-none rounded-xl border border-blue-100 bg-blue-50/30 p-3 text-sm text-gray-700 placeholder:text-gray-400 outline-none transition-all focus:border-blue-300 focus:ring-2 focus:ring-blue-50"
          />

          <div className="flex items-center justify-between gap-3">
            <span className="text-[11px] text-gray-400">
              {toPersianDigits(message.length)}/{toPersianDigits(2000)}
            </span>

            <div className="flex items-center gap-2">
              {editingCommentId !== null && (
                <button
                  type="button"
                  onClick={handleCancelEdit}
                  className="flex items-center gap-1.5 px-3 py-2 rounded-xl border border-gray-200 text-gray-500 hover:bg-gray-50 text-xs transition-colors"
                >
                  <IconX size={14} />
                  انصراف
                </button>
              )}

              <button
                type="button"
                onClick={handleSubmit}
                disabled={!editingRate || submitting}
                className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-blue-800 hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed text-white text-xs font-semibold transition-all"
              >
                {submitting ? (
                  <IconLoader2 size={15} className="animate-spin" />
                ) : (
                  <IconSend size={15} />
                )}

                {editingCommentId !== null ? "ذخیره تغییرات" : "ارسال نظر"}
              </button>
            </div>
          </div>
        </div>

        {!accessToken && (
          <div className="absolute inset-0 z-10 flex items-center justify-center rounded-xl bg-white/50">
            <div className="flex flex-col items-center gap-2 text-center">
              <IconLogin size={25} className="text-blue-400" />

              <p className="text-xs text-gray-600">
                برای ثبت نظر ابتدا{" "}
                <Link
                  to="/login"
                  className="text-blue-600 font-semibold hover:underline"
                >
                  وارد شوید
                </Link>
              </p>
            </div>
          </div>
        )}
      </div>

      <div className="h-px bg-blue-50" />

      {/* Comments List */}
      {comments.length > 0 ? (
        <div className="flex flex-col gap-4">
          {comments.map((comment) => {
            const currentUserId = Number(user?.id);
            const isOwner = canManageComment(comment);

            const isLiked = (comment.likedByUserIds ?? []).includes(
              currentUserId
            );

            const isDisliked = (comment.dislikedByUserIds ?? []).includes(
              currentUserId
            );

            return (
              <article key={comment.id} className="flex flex-col gap-2">
                <div className="flex items-start gap-3 bg-blue-50/40 border border-blue-50 rounded-xl p-3 sm:p-4">
                  {/* Avatar */}
                  <div className="w-9 h-9 rounded-full bg-blue-800 flex items-center justify-center text-white text-xs font-bold flex-shrink-0">
                    {comment.username?.[0] ?? "؟"}
                  </div>

                  <div className="flex-1 min-w-0">
                    {/* User Info */}
                    <div className="flex items-center justify-between gap-2 flex-wrap">
                      <span className="text-sm font-semibold text-gray-800">
                        {comment.username}
                      </span>

                      <div className="flex items-center gap-0.5">
                        {Array.from({ length: 5 }, (_, index) => (
                          <IconStar
                            key={index}
                            size={15}
                            className={
                              index < (comment.rate ?? 0)
                                ? "text-amber-400 fill-amber-400"
                                : "text-gray-300"
                            }
                          />
                        ))}
                      </div>
                    </div>

                    {/* Message */}
                    <p className="text-sm text-gray-600 leading-7 mt-2 whitespace-pre-wrap break-words">
                      {comment.message}
                    </p>

                    {/* Date */}
                    <span className="block text-[11px] text-gray-400 mt-2">
                      {toPersianDigits(comment.creationDate)}
                    </span>

                    {/* Actions */}
                    <div className="flex items-center justify-between gap-2 mt-3 pt-2 border-t border-blue-100/70">
                      <div className="flex items-center gap-3">
                        <button
                          type="button"
                          disabled={!accessToken}
                          onClick={() => handleLike(comment.id)}
                          className={`flex items-center gap-1 text-xs transition-colors disabled:opacity-40 ${
                            isLiked
                              ? "text-blue-800 font-semibold"
                              : "text-gray-400 hover:text-blue-700"
                          }`}
                        >
                          <IconThumbUp size={16} />
                          {comment.likeCount ?? 0}
                        </button>

                        <button
                          type="button"
                          disabled={!accessToken}
                          onClick={() => handleDislike(comment.id)}
                          className={`flex items-center gap-1 text-xs transition-colors disabled:opacity-40 ${
                            isDisliked
                              ? "text-rose-600 font-semibold"
                              : "text-gray-400 hover:text-rose-600"
                          }`}
                        >
                          <IconThumbDown size={16} />
                          {comment.dislikeCount ?? 0}
                        </button>
                      </div>

                      {accessToken && isOwner && (
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => handleEdit(comment)}
                            className="flex items-center gap-1 text-[10px] text-gray-400 hover:text-blue-700 transition-colors"
                          >
                            <IconPencil size={14} />
                            ویرایش
                          </button>

                          <button
                            type="button"
                            disabled={pendingDeleteId === comment.id}
                            onClick={() => handleDelete(comment.id)}
                            className="flex items-center gap-1 text-[10px] text-gray-400 hover:text-rose-600 disabled:opacity-50 transition-colors"
                          >
                            {pendingDeleteId === comment.id ? (
                              <IconLoader2 size={14} className="animate-spin" />
                            ) : (
                              <IconTrash size={14} />
                            )}
                            حذف
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                </div>

                {/* Admin Reply */}
                {comment.reply && (
                  <div className="flex items-start gap-3 bg-blue-50 border border-blue-100 rounded-xl p-3 sm:p-4 mr-5 sm:mr-8">
                    <div className="w-8 h-8 rounded-full bg-blue-800 flex items-center justify-center text-white text-[10px] font-bold flex-shrink-0">
                      ادمین
                    </div>

                    <div className="flex-1 min-w-0">
                      <span className="text-xs font-semibold text-blue-800">
                        پشتیبانی فارماپلاس
                      </span>

                      <p className="text-sm text-gray-600 leading-6 mt-1.5">
                        {comment.reply}
                      </p>
                    </div>
                  </div>
                )}
              </article>
            );
          })}
        </div>
      ) : (
        <div className="flex flex-col items-center justify-center py-8 gap-3">
          <div className="w-12 h-12 rounded-2xl bg-blue-50 flex items-center justify-center">
            <IconSend size={22} className="text-blue-300" />
          </div>

          <p className="text-sm text-gray-500">
            هنوز نظری برای این مقاله ثبت نشده است.
          </p>

          <p className="text-xs text-gray-400">
            اولین نفری باشید که نظر خود را ثبت می‌کند.
          </p>
        </div>
      )}
      <ConfirmModal
        open={deleteTargetId !== null}
        title="حذف نظر"
        description="آیا مطمئن هستید که می‌خواهید این نظر را حذف کنید؟ این عملیات قابل بازگشت نیست."
        confirmLabel="بله، حذف شود"
        cancelLabel="انصراف"
        loading={pendingDeleteId !== null}
        onConfirm={handleConfirmDelete}
        onCancel={() => {
          if (pendingDeleteId === null) {
            setDeleteTargetId(null);
          }
        }}
      />
    </section>
  );
}
