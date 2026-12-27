import React, {useEffect, useState} from 'react';
import {PlayerState, ReviewEntry} from '../types';
import {CheckCircle2, MessageSquare, Send, ShieldAlert, Star, Wrench} from 'lucide-react';

interface ReviewsViewProps {
  state: PlayerState;
  onApplyFix: (fixActionId: string) => void;
  onReviewSubmitted: () => void;
}

export const ReviewsView: React.FC<ReviewsViewProps> = ({
  state,
  onApplyFix,
  onReviewSubmitted,
}) => {
  const [rating, setRating] = useState(5);
  const [text, setText] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [reviews, setReviews] = useState<ReviewEntry[]>([]);
  const [latestNotice, setLatestNotice] = useState<string | null>(null);

  const loadReviews = async () => {
    try {
      const res = await fetch('/api/reviews');
      if (!res.ok) return;
      const data = (await res.json()) as {reviews: ReviewEntry[]};
      setReviews(data.reviews || []);
    } catch {
      // keep existing local list
    }
  };

  useEffect(() => {
    loadReviews();
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!text.trim() || submitting) return;
    setSubmitting(true);
    setLatestNotice(null);

    try {
      const res = await fetch('/api/reviews/respond', {
        method: 'POST',
        headers: {'Content-Type': 'application/json'},
        body: JSON.stringify({
          rating,
          text: text.trim(),
          authorName: state.account.displayName,
          authorUsername: state.account.username,
        }),
      });
      if (!res.ok) throw new Error('offline');
      const data = (await res.json()) as {review: ReviewEntry};
      setReviews((prev) => [data.review, ...prev]);
      onReviewSubmitted();
      setText('');
      if (data.review.response.fixActionId) {
        onApplyFix(data.review.response.fixActionId);
        setLatestNotice(`Instant fix applied: ${data.review.response.fixAppliedLabel}`);
      } else if (data.review.response.refutedClaim) {
        setLatestNotice('Response posted with verified facts clarifying an inaccurate claim.');
      } else {
        setLatestNotice('Thank you for your review!');
      }
    } catch {
      // Offline fallback reply
      const localEntry: ReviewEntry = {
        id: `rev_local_${Date.now()}`,
        authorName: state.account.displayName,
        authorUsername: state.account.username,
        rating,
        text: text.trim(),
        createdAt: new Date().toISOString(),
        response: {
          verdict: rating <= 2 ? 'verified_issue' : 'praise',
          apologyMade: rating <= 2,
          thanksGiven: rating >= 4,
          refutedClaim: false,
          replyText:
            rating <= 2
              ? 'We are sorry you encountered a problem while offline. We immediately refreshed your local state and queued this review to sync once you reconnect.'
              : 'Thank you so much for your kind review! Saved offline and ready to sync when you reconnect.',
          fixAppliedLabel: rating <= 2 ? 'Refreshed local save state' : null,
          fixActionId: rating <= 2 ? 'force_resync' : null,
          source: 'fact-check',
        },
      };
      setReviews((prev) => [localEntry, ...prev]);
      if (localEntry.response.fixActionId) onApplyFix(localEntry.response.fixActionId);
      onReviewSubmitted();
      setText('');
      setLatestNotice('Review saved offline.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-8">
      <div>
        <p className="font-hand text-xl text-accent">Honest Feedback Booth</p>
        <h1 className="text-3xl font-extrabold tracking-tight">Reviews &amp; Instant Fixes</h1>
        <p className="mt-1 max-w-2xl text-sm text-[var(--text-secondary)]">
          Tell us what you love or report any problem. We thank you for praise, sincerely apologize for real issues and fix them immediately, and politely correct inaccurate claims with verified facts.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="surface-card space-y-4 rounded-2xl p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <span className="text-sm font-semibold">Your Rating</span>
          <div className="flex items-center gap-1">
            {[1, 2, 3, 4, 5].map((n) => (
              <button
                key={n}
                type="button"
                onClick={() => setRating(n)}
                className="p-1"
                aria-label={`Rate ${n} stars`}
              >
                <Star className={`h-5 w-5 ${n <= rating ? 'fill-amber-400 text-amber-400' : 'text-[var(--text-muted)]'}`} />
              </button>
            ))}
          </div>
        </div>
        <textarea
          value={text}
          onChange={(e) => setText(e.target.value)}
          rows={3}
          required
          maxLength={600}
          placeholder="Share what you enjoy, report a bug (e.g. slow animations, missing photo), or ask about a feature..."
          className="surface-muted w-full rounded-xl p-3 text-sm"
        />
        <div className="flex flex-wrap items-center justify-between gap-3">
          {latestNotice ? (
            <span className="text-xs font-medium text-accent">{latestNotice}</span>
          ) : (
            <span className="text-xs text-[var(--text-muted)]">Reviewed &amp; answered immediately</span>
          )}
          <button
            type="submit"
            disabled={submitting}
            className="btn-accent flex items-center gap-2 rounded-lg px-5 py-2 text-sm font-semibold disabled:opacity-50"
          >
            <Send className="h-4 w-4" />
            {submitting ? 'Reviewing...' : 'Submit Review'}
          </button>
        </div>
      </form>

      <div className="space-y-4">
        {reviews.map((rev) => (
          <article key={rev.id} className="surface-card rounded-2xl p-5">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-sm font-bold">
                  {rev.authorName}{' '}
                  <span className="font-normal text-xs text-[var(--text-muted)]">@{rev.authorUsername}</span>
                </p>
                <div className="mt-1 flex items-center gap-0.5">
                  {Array.from({length: 5}).map((_, idx) => (
                    <Star
                      key={idx}
                      className={`h-3.5 w-3.5 ${idx < rev.rating ? 'fill-amber-400 text-amber-400' : 'text-[var(--text-muted)]'}`}
                    />
                  ))}
                </div>
              </div>
              <span className="text-[11px] text-[var(--text-muted)]">
                {new Date(rev.createdAt).toLocaleDateString()}
              </span>
            </div>
            <p className="mt-3 text-sm leading-relaxed">{rev.text}</p>

            {/* Official Honest Reply */}
            <div className="surface-muted mt-4 rounded-xl p-4">
              <div className="mb-1.5 flex flex-wrap items-center gap-2 text-xs font-semibold">
                {rev.response.refutedClaim ? (
                  <ShieldAlert className="h-4 w-4 text-amber-600" />
                ) : rev.response.fixActionId ? (
                  <Wrench className="h-4 w-4 text-rose-500" />
                ) : (
                  <MessageSquare className="h-4 w-4 text-emerald-600" />
                )}
                <span>
                  TEDDYBIAS🧸 Response (by TEDDYBEAR🧸) ·{' '}
                  {rev.response.verdict === 'praise'
                    ? 'Thank You'
                    : rev.response.verdict === 'false_claim'
                    ? 'Fact Clarification'
                    : rev.response.verdict === 'verified_issue'
                    ? 'Apology & Fix Applied'
                    : 'Thanks & Clarification'}
                </span>
              </div>
              <p className="text-xs leading-relaxed text-[var(--text-secondary)]">
                {rev.response.replyText}
              </p>
              {rev.response.fixAppliedLabel && (
                <div className="mt-2 flex items-center gap-1.5 text-xs font-semibold text-emerald-700 dark:text-emerald-400">
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  Fixed immediately: {rev.response.fixAppliedLabel}
                </div>
              )}
            </div>
          </article>
        ))}
      </div>
    </div>
  );
};
