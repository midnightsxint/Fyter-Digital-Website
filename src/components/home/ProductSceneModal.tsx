import { useEffect, useId, useRef, useState } from 'react';
import { SITE_MEDIA } from '../../config/media';

export type SceneCaptureId =
  | 'locations'
  | 'reviewed'
  | 'resident'
  | 'staff'
  | 'review'
  | 'document'
  | 'estimate'
  | 'summary';

export interface SceneCaptureMeta {
  id: SceneCaptureId;
  title: string;
  description: string;
  src: string;
  alt: string;
}

export const SCENE_CAPTURES: Record<SceneCaptureId, SceneCaptureMeta> = {
  locations: {
    id: 'locations',
    title: 'ONE HOUSE · Concept',
    description:
      'Central has an outdated menu on one of four displays. The store manager needs to check the player connection and confirm the approved version.',
    src: SITE_MEDIA.screenLocations.src,
    alt: SITE_MEDIA.screenLocations.alt,
  },
  reviewed: {
    id: 'reviewed',
    title: 'ONE HOUSE · Concept',
    description:
      'One location has been reviewed. The store manager still needs to verify the physical display. No equipment is connected.',
    src: SITE_MEDIA.screenReviewed.src,
    alt: SITE_MEDIA.screenReviewed.alt,
  },
  resident: {
    id: 'resident',
    title: 'Alder Crossing · Fictional town',
    description:
      'The resident portal combines a record search with a directory of departments, services and meetings.',
    src: SITE_MEDIA.screenResident.src,
    alt: SITE_MEDIA.screenResident.alt,
  },
  staff: {
    id: 'staff',
    title: 'Alder Crossing · Staff demo',
    description:
      'The publishing desk shows four sample records and their publication status.',
    src: SITE_MEDIA.screenStaff.src,
    alt: SITE_MEDIA.screenStaff.alt,
  },
  review: {
    id: 'review',
    title: 'Alder Crossing · Review demo',
    description:
      'A reviewer can check accuracy, links and reading order before approving a revision or sending it back.',
    src: SITE_MEDIA.screenReview.src,
    alt: SITE_MEDIA.screenReview.alt,
  },
  document: {
    id: 'document',
    title: 'Alder Crossing · Sample agenda',
    description:
      'The library access meeting agenda includes an HTML version and a plain text download.',
    src: SITE_MEDIA.screenDocument.src,
    alt: SITE_MEDIA.screenDocument.alt,
  },
  estimate: {
    id: 'estimate',
    title: 'Commercial · Sample request',
    description:
      'A customer chooses a washer, dryer or refrigerator. The next questions depend on that selection.',
    src: SITE_MEDIA.screenEstimate.src,
    alt: SITE_MEDIA.screenEstimate.alt,
  },
  summary: {
    id: 'summary',
    title: 'Commercial · Sample summary',
    description:
      'The customer can edit the appliance, symptom and visit preference. No booking is made or request sent.',
    src: SITE_MEDIA.screenSummary.src,
    alt: SITE_MEDIA.screenSummary.alt,
  },
};

interface ProductSceneModalProps {
  captureId: SceneCaptureId | null;
  returnFocusRef?: React.RefObject<HTMLElement | null>;
  onClose: () => void;
}

export function ProductSceneModal({ captureId, returnFocusRef, onClose }: ProductSceneModalProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  const [zoomed, setZoomed] = useState(false);

  useEffect(() => {
    const dlg = dialogRef.current;
    if (!dlg) return;

    if (captureId) {
      setZoomed(false);
      if (!dlg.open) {
        dlg.showModal();
      }
    } else if (dlg.open) {
      dlg.close();
    }
  }, [captureId]);

  const handleClose = () => {
    onClose();
    window.requestAnimationFrame(() => {
      returnFocusRef?.current?.focus();
    });
  };

  const capture = captureId ? SCENE_CAPTURES[captureId] : null;

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby={titleId}
      onClose={handleClose}
      onClick={(e) => {
        if (e.target === dialogRef.current) {
          dialogRef.current?.close();
        }
      }}
      className="fy-sys-dialog"
    >
      {capture && (
        <>
          <div className="sticky top-0 z-10 flex flex-wrap items-center justify-between gap-3 border-b border-[#dce6f5] bg-white px-5 py-3 text-[#091d38]">
            <b id={titleId} className="text-sm sm:text-base font-bold text-[#081d3c]">
              {capture.title}
            </b>
            <div className="flex items-center gap-4">
              <button
                type="button"
                onClick={() => setZoomed((prev) => !prev)}
                className="fy-clean-btn min-h-[44px] px-2 text-sm font-bold text-[#0755df] hover:underline cursor-pointer"
              >
                {zoomed ? 'Fit' : 'Zoom'}
              </button>
              <button
                type="button"
                onClick={() => dialogRef.current?.close()}
                className="fy-clean-btn min-h-[44px] px-2 text-sm font-bold text-[#081d3c] hover:underline cursor-pointer"
              >
                Close ×
              </button>
            </div>
          </div>

          <div className={zoomed ? 'fy-sys-dialog-pan bg-[#f5f8fc]' : 'bg-[#f5f8fc]'}>
            <img
              src={capture.src}
              alt={capture.alt}
              className="block w-full h-auto"
            />
          </div>

          <div className="border-t border-[#dce6f5] bg-white px-5 py-4">
            <p className="text-sm sm:text-[15px] leading-relaxed text-[#394d67]">
              {capture.description}
            </p>
            <p className="mt-1 text-xs font-medium text-[#526580]">
              Sample data shown for illustration. No live customer systems or equipment are connected.
            </p>
          </div>
        </>
      )}
    </dialog>
  );
}
