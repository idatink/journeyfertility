import { useEffect, useRef, useState } from 'react';
import { Play, X, Clock } from 'lucide-react';
import {
  STORIES,
  EXAMPLE_STORIES,
  PATH_LABELS,
  type JourneyStory,
} from '../lib/stories';
import { trackEvent } from '../lib/analytics';

/**
 * "Women who've been where you are": video stories on the homepage.
 *
 * Each card carries enough to be useful without playing the video (her age,
 * the question that started it, what she chose) and is built to make the
 * click feel worth it (her own question as the headline, a play affordance
 * and the length up front).
 *
 * Privacy: the YouTube player is loaded only after the visitor presses play,
 * from youtube-nocookie.com, so nothing third-party loads with the homepage.
 */

function usePreviewMode() {
  if (typeof window === 'undefined') return false;
  return new URLSearchParams(window.location.search).has('preview-stories');
}

export function JourneyStories() {
  const preview = usePreviewMode();
  const real = STORIES.filter((s) => s.consented);
  const stories = real.length > 0 ? real : preview ? EXAMPLE_STORIES : [];
  const isExample = real.length === 0;
  const [open, setOpen] = useState<JourneyStory | null>(null);

  if (stories.length === 0) return null;

  return (
    <section aria-labelledby="journey-stories-heading" className="max-w-7xl mx-auto px-6 py-16">
      <p className="text-xs font-semibold tracking-[0.18em] uppercase text-[#C2542E] mb-3">
        Real journeys
      </p>
      <h2 id="journey-stories-heading" className="text-3xl md:text-4xl font-bold text-[#2F2C2A] mb-3">
        Women who've been where you are
      </h2>
      <p className="text-gray-600 max-w-2xl mb-10">
        Short videos from women who had the same questions, and what they chose to do.
        Shared with their consent. Their stories, not medical advice.
      </p>

      <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {stories.map((story) => (
          <li key={story.id}>
            <StoryCard story={story} example={isExample} onPlay={() => {
                trackEvent('story-play', story.id);
                setOpen(story);
              }} />
          </li>
        ))}
      </ul>

      {open && <StoryModal story={open} example={isExample} onClose={() => setOpen(null)} />}
    </section>
  );
}

function StoryCard({
  story,
  example,
  onPlay,
}: {
  story: JourneyStory;
  example: boolean;
  onPlay: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onPlay}
      className="group w-full text-left rounded-3xl overflow-hidden bg-white shadow-sm ring-1 ring-black/5 hover:shadow-lg transition-shadow focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C2542E] focus-visible:ring-offset-2"
      aria-label={`Watch ${story.name}'s story, ${story.duration}: ${story.startingQuestion}`}
    >
      {/* Thumbnail */}
      <div className="relative aspect-[16/10] bg-gradient-to-br from-[#F3E6DD] via-[#EAD9CF] to-[#C3D3E2] overflow-hidden">
        {story.thumbnail && (
          <img
            src={story.thumbnail}
            alt=""
            loading="lazy"
            className="absolute inset-0 w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.03] motion-reduce:transition-none motion-reduce:group-hover:scale-100"
          />
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-black/45 via-black/0 to-black/0" />

        <span className="absolute top-3 left-3 px-3 py-1 rounded-full bg-white/90 text-xs font-medium text-[#2F2C2A]">
          {PATH_LABELS[story.path]}
        </span>
        {example && (
          <span className="absolute top-3 right-3 px-3 py-1 rounded-full bg-[#2F2C2A] text-xs font-semibold text-white">
            Example
          </span>
        )}

        <span className="absolute inset-0 flex items-center justify-center">
          <span className="w-16 h-16 rounded-full bg-white/90 group-hover:bg-white flex items-center justify-center shadow-md transition-transform group-hover:scale-110 motion-reduce:group-hover:scale-100">
            <Play className="w-7 h-7 text-[#2F2C2A] ml-1" fill="currentColor" aria-hidden="true" />
          </span>
        </span>

        <span className="absolute bottom-3 right-3 flex items-center gap-2 text-xs text-white">
          {story.hasCaptions && (
            <span className="px-2 py-1 rounded-md bg-black/50 font-semibold" aria-label="Captions available">
              CC
            </span>
          )}
          <span className="flex items-center gap-1 px-2 py-1 rounded-md bg-black/50">
            <Clock className="w-3.5 h-3.5" aria-hidden="true" /> {story.duration}
          </span>
        </span>
      </div>

      {/* Body: useful without playing */}
      <div className="p-5">
        <p className="text-sm text-gray-500 mb-2">
          {story.name} · started at {story.ageAtStart}
        </p>
        <p className="text-lg font-semibold text-[#2F2C2A] leading-snug mb-4">{story.startingQuestion}</p>
        <dl className="text-sm mb-5">
          <dt className="text-gray-500">What she did</dt>
          <dd className="text-[#2F2C2A]">{story.whatSheDid}</dd>
        </dl>
        <span className="inline-flex items-center gap-2 text-sm font-semibold text-[#C2542E]">
          Watch her story <span aria-hidden="true">→</span>
        </span>
      </div>
    </button>
  );
}

function StoryModal({
  story,
  example,
  onClose,
}: {
  story: JourneyStory;
  example: boolean;
  onClose: () => void;
}) {
  const closeRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    closeRef.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', onKey);
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = prevOverflow;
    };
  }, [onClose]);

  const src = story.youtubeId
    ? `https://www.youtube-nocookie.com/embed/${encodeURIComponent(story.youtubeId)}?autoplay=1&cc_load_policy=1&rel=0&modestbranding=1`
    : '';

  return (
    <div
      className="fixed inset-0 z-50 bg-black/70 flex items-center justify-center p-4"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label={`${story.name}'s story`}
    >
      <div
        className="relative w-full max-w-3xl bg-white rounded-3xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="aspect-video bg-black">
          {src ? (
            <iframe
              src={src}
              title={`${story.name}'s fertility journey`}
              className="w-full h-full"
              allow="autoplay; encrypted-media; picture-in-picture"
              allowFullScreen
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center text-white/80 text-sm px-6 text-center">
              {example ? 'Example card: the video will play here.' : 'This video is not available right now.'}
            </div>
          )}
        </div>
        <div className="p-6">
          <p className="text-sm text-gray-500 mb-1">
            {story.name} · started at {story.ageAtStart} · {PATH_LABELS[story.path]}
          </p>
          <p className="text-lg italic text-[#2F2C2A] mb-3">“{story.quote}”</p>
          <p className="text-xs text-gray-500">
            Her experience, shared with her consent. Everyone's situation is different; talk to
            your GP or a fertility clinician about yours.
          </p>
        </div>
        <button
          ref={closeRef}
          type="button"
          onClick={onClose}
          aria-label="Close video"
          className="absolute top-3 right-3 w-10 h-10 rounded-full bg-white/90 hover:bg-white flex items-center justify-center focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C2542E]"
        >
          <X className="w-5 h-5 text-[#2F2C2A]" />
        </button>
      </div>
    </div>
  );
}
