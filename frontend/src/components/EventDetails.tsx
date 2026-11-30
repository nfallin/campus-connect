import { useEffect, useRef, useState, type KeyboardEvent } from 'react'
import EventForm, { type EventFormData } from './EventForm'
import type { Event } from '../types'
import {
  formatDateForScreenReader,
  fromUtcDateTimeToLocalDisplayTime,
  fromUtcDateTimeToLocalTime,
} from '../lib/eventDateTime'
import './EventDetails.css'
import EventImage from './EventImage'
import useEventImage from './useEventImage'

type EventDetailsProps = {
  event: Event
  hasRSVPed: boolean
  isLoading: boolean
  disabled: boolean
  isOwner: boolean
  onRSVP: () => void
  onRemoveRSVP: () => void
  onSignIn: () => void
  onSave: (data: EventFormData) => Promise<void>
  onCancelEvent: () => Promise<void>
  onClose: () => void
  onDownloadCalendar: () => void
}

export function toFormData(event: Event): EventFormData {
  const dateTime = new Date(event.dateTime)
  const hours = dateTime.getHours()
  return {
    title: event.title,
    date: event.date,
    hour: String(hours % 12 || 12),
    minute: String(dateTime.getMinutes()).padStart(2, '0'),
    period: hours >= 12 ? 'PM' : 'AM',
    endTime: fromUtcDateTimeToLocalTime(event.endDateTime),
    location: event.location,
    clubName: event.clubName,
    description: event.description,
    contactEmail: event.contactEmail,
    website: event.website,
    interests: event.interests,
  }
}

function toWebsiteHref(website: string) {
  return /^https?:\/\//i.test(website) ? website : `https://${website}`
}

function EventDetails({
  event,
  hasRSVPed,
  isLoading,
  disabled,
  isOwner,
  onRSVP,
  onRemoveRSVP,
  onSignIn,
  onSave,
  onCancelEvent,
  onClose,
  onDownloadCalendar,
}: EventDetailsProps) {
  const [isEditing, setIsEditing] = useState(false)
  const imageUrl = useEventImage(event.id, event.hasImage, event.imageVersion)
  const [isCancelling, setIsCancelling] = useState(false)
  const dialogRef = useRef<HTMLElement>(null)
  const closeButtonRef = useRef<HTMLButtonElement>(null)
  const editButtonRef = useRef<HTMLButtonElement>(null)
  const previousFocusRef = useRef<HTMLElement | null>(null)
  const wasEditingRef = useRef(false)

  useEffect(() => {
    previousFocusRef.current = document.activeElement instanceof HTMLElement
      ? document.activeElement
      : null
    closeButtonRef.current?.focus()

    return () => {
      if (previousFocusRef.current?.isConnected) {
        previousFocusRef.current.focus()
      } else {
        document.querySelector<HTMLElement>('main h1[tabindex="-1"]')?.focus()
      }
    }
  }, [])

  useEffect(() => {
    if (isEditing) {
      dialogRef.current?.querySelector<HTMLElement>(
        'input:not([type="checkbox"]), select, textarea',
      )?.focus()
    } else if (wasEditingRef.current) {
      editButtonRef.current?.focus()
    }
    wasEditingRef.current = isEditing
  }, [isEditing])

  function handleDialogKeyDown(event: KeyboardEvent<HTMLElement>) {
    if (event.target instanceof Element && event.target.closest('dialog[open]')) {
      return
    }

    if (event.key === 'Escape') {
      event.preventDefault()
      onClose()
      return
    }

    if (event.key !== 'Tab' || !dialogRef.current) return

    const focusableElements = Array.from(
      dialogRef.current.querySelectorAll<HTMLElement>(
        'a[href], button:not(:disabled), input:not(:disabled), select:not(:disabled), textarea:not(:disabled), [tabindex]:not([tabindex="-1"])',
      ),
    ).filter((element) => element.getClientRects().length > 0)
    if (focusableElements.length === 0) {
      event.preventDefault()
      return
    }

    const first = focusableElements[0]
    const last = focusableElements[focusableElements.length - 1]
    if (event.shiftKey && (document.activeElement === first || !dialogRef.current.contains(document.activeElement))) {
      event.preventDefault()
      last.focus()
    } else if (!event.shiftKey && (document.activeElement === last || !dialogRef.current.contains(document.activeElement))) {
      event.preventDefault()
      first.focus()
    }
  }

  async function handleCancelEvent() {
    if (!window.confirm(`Delete "${event.title}"? This will permanently remove the event and its registrations.`)) {
      return
    }

    setIsCancelling(true)
    try {
      await onCancelEvent()
    } catch (error) {
      console.error('Failed to cancel event', error)
      window.alert(
        error instanceof Error
          ? `Unable to delete event: ${error.message}`
          : 'Unable to delete event. Please try again.',
      )
    } finally {
      setIsCancelling(false)
    }
  }

  return (
    <div className="event-details-backdrop" onClick={onClose}>
      <section
        ref={dialogRef}
        className={`event-details${isEditing ? ' event-details-is-editing' : ''}`}
        role="dialog"
        aria-modal="true"
        aria-labelledby="event-details-title"
        onClick={(e) => e.stopPropagation()}
        onKeyDown={handleDialogKeyDown}
      >
        <div className="event-details-header">
          <span />
          <h2 id="event-details-title">{isEditing ? 'Edit event' : event.title}</h2>
          <button ref={closeButtonRef} type="button" className="button button-secondary event-details-close" onClick={onClose}>
            Close
          </button>
        </div>

        {isEditing ? (
          <div className="event-details-editor-view">
            <EventForm
              key={event.id + event.dateTime}
              initialData={toFormData(event)}
              initialImageUrl={imageUrl ?? undefined}
              onSubmit={async (data) => {
                await onSave(data)
                setIsEditing(false)
              }}
              onCancel={() => setIsEditing(false)}
              submitLabel="Save changes"
              submittingLabel="Saving..."
            />
          </div>
        ) : (
          <>
            <div className="event-details-content">
              <div className={`event-details-layout${event.hasImage ? ' event-details-has-image' : ''}`}>
                <div className="event-details-info">
                  <div className="event-details-section event-details-organization">
                    <span className="event-details-label">Organization</span>
                    <p className="event-details-club">{event.clubName || 'Club not specified'}</p>
                  </div>

                  {event.interests.length > 0 && (
                    <div className="event-details-section">
                      <span className="event-details-label">Interests</span>
                      <div className="event-details-interests" role="list" aria-label="Event interests">
                        {event.interests.map((interest) => (
                          <span
                            className="event-details-interest-tag"
                            role="listitem"
                            key={interest}
                          >
                            {interest}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}

                  <div className="event-details-section">
                    <span className="event-details-label">When</span>
                    <div className="event-details-when">
                      <time dateTime={event.date}>
                        {formatDateForScreenReader(event.date)}
                      </time>
                      <div>
                        <time dateTime={event.dateTime}>{event.time}</time>
                        {event.endDateTime && (
                          <>
                            {' to '}
                            <time dateTime={event.endDateTime}>
                              {fromUtcDateTimeToLocalDisplayTime(event.endDateTime)}
                            </time>
                          </>
                        )}
                      </div>
                    </div>
                  </div>

                  <div className="event-details-section">
                    <span className="event-details-label">Where</span>
                    <p className="event-details-value">{event.location}</p>
                  </div>

                  <div className="event-details-section">
                    <span className="event-details-label">About this event</span>
                    <p className="event-details-value event-details-description">
                      {event.description || 'No description provided.'}
                    </p>
                  </div>

                  {(event.contactEmail || event.website) && (
                    <div className="event-details-section">
                      <span className="event-details-label">Contact</span>
                      <div className="event-details-value event-details-contact">
                        {event.contactEmail && (
                          <a href={`mailto:${event.contactEmail}`}>{event.contactEmail}</a>
                        )}
                        {event.contactEmail && event.website && ' · '}
                        {event.website && (
                          <a href={toWebsiteHref(event.website)} target="_blank" rel="noreferrer">
                            {event.website}
                          </a>
                        )}
                      </div>
                    </div>
                  )}
                </div>

                {event.hasImage && (
                  <div className="event-details-image-slot">
                    <EventImage
                      eventId={event.id}
                      hasImage={event.hasImage}
                      imageVersion={event.imageVersion}
                      alt={`Event poster for ${event.title}`}
                      className="event-details-image"
                    />
                  </div>
                )}
              </div>
            </div>
            <div className="event-details-actions">
              <button
                type="button"
                className={`button create-btn event-details-rsvp ${
                  disabled && !event.pending ? 'button-secondary' : 'button-primary'
                }`}
                onClick={disabled ? onSignIn : hasRSVPed ? onRemoveRSVP : onRSVP}
                disabled={event.pending || isLoading}
                title={disabled ? 'Sign in to register for this event' : undefined}
              >
                {isLoading
                  ? 'Please wait...'
                  : event.pending
                    ? 'Pending approval'
                    : disabled
                    ? 'Sign in to register'
                    : hasRSVPed
                      ? 'Cancel registration'
                      : 'Register'}
              </button>
              {isOwner && (
                <button
                  ref={editButtonRef}
                  type="button"
                  className="button button-secondary event-details-edit-toggle"
                  onClick={() => setIsEditing(true)}
                >
                  Edit event
                </button>
              )}
              {isOwner && (
                <button
                  type="button"
                  className="button button-secondary event-details-cancel-event"
                  onClick={handleCancelEvent}
                  disabled={isCancelling}
                >
                  {isCancelling ? 'Deleting...' : 'Delete event'}
                </button>
              )}
              {!event.pending && (
                <button
                  type="button"
                  className="button button-secondary event-details-calendar-button"
                  title="Downloads an iCalendar (.ics) file. Open it with your calendar app to add this event."
                  onClick={onDownloadCalendar}
                >
                  Add to calendar
                </button>
              )}
            </div>
          </>
        )}
      </section>
    </div>
  )
}

export default EventDetails
