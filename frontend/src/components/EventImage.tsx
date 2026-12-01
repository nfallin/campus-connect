
import { useRef } from 'react'
import useEventImage from './useEventImage'

type EventImageProps = {
  eventId: number
  hasImage: boolean
  imageVersion?: number
  alt: string
  className?: string
}

function EventImage({
  eventId,
  hasImage,
  imageVersion,
  alt,
  className = '',
}: EventImageProps) {
  const imageUrl = useEventImage(eventId, hasImage, imageVersion)
  const viewerRef = useRef<HTMLDialogElement>(null)

  if (!hasImage || !imageUrl) {
    return null
  }

  return (
    <div className={`event-image-container ${className}`}>
      <button
        type="button"
        className="event-image-trigger"
        aria-label={`Enlarge image: ${alt}`}
        onClick={() => viewerRef.current?.showModal()}
      >
        <img src={imageUrl} alt={alt} className="event-image" />
      </button>
      <dialog
        ref={viewerRef}
        className="event-image-viewer"
        aria-label={`Enlarged image: ${alt}`}
        onClick={(event) => {
          if (event.target === event.currentTarget) {
            event.currentTarget.close()
          }
        }}
      >
        <div className="event-image-viewer-content">
          <button
            type="button"
            className="event-image-viewer-close"
            aria-label="Close image viewer"
            autoFocus
            onClick={() => viewerRef.current?.close()}
          >
            Close
          </button>
          <img src={imageUrl} alt={alt} className="event-image-viewer-image" />
        </div>
      </dialog>
    </div>
  )
}

export default EventImage
