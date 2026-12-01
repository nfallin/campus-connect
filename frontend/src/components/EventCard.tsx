import type { Event } from '../types'
import {
  formatDateForScreenReader,
  formatUtcDateTimeForScreenReader,
  fromUtcDateTimeToLocalDisplayTime,
} from '../lib/eventDateTime'
import './EventCard.css'

type EventCardProps = {
  event: Event
  hasRSVPed: boolean
  isLoading: boolean
  disabled: boolean
  onRSVP: () => void
  onRemoveRSVP: () => void
  onSignIn: () => void
  onOpen: () => void
}

export function toWebsiteHref(website: string) {
  return /^https?:\/\//i.test(website) ? website : `https://${website}`
}

export function formatDate(value: string) {
  const [year, month, day] = value.split('-')
  if (!year || !month || !day) return value
  return `${month}/${day}/${year}`
}

function EventCard({
  event,
  hasRSVPed,
  isLoading,
  disabled,
  onRSVP,
  onRemoveRSVP,
  onSignIn,
  onOpen,
}: EventCardProps) {
  return (
    <li className="event-item">
      <button
        type="button"
        className="event-item-open"
        aria-haspopup="dialog"
        onClick={(clickEvent) => {
          clickEvent.currentTarget.focus()
          onOpen()
        }}
      >
        <span className="event-heading">
          <span className="event-title" role="heading" aria-level={2}>{event.title}</span>
          <span className="event-club">
            {event.clubName || 'Club not specified'}
          </span>
          {event.interests.length > 0 && (
            <span className="event-interest-tags" role="list" aria-label="Event interests">
              {event.interests.map((interest) => (
                <span className="event-interest-tag" role="listitem" key={interest}>{interest}</span>
              ))}
            </span>
          )}
        </span>

        <span className="event-meta-grid">
          <span className="event-section">
            <span className="event-label">When</span>
            <span className="event-value">
              <time dateTime={event.date}>
                <span className="visually-hidden">{formatDateForScreenReader(event.date)}</span>
                <span aria-hidden="true">{formatDate(event.date)}</span>
              </time>
              <span aria-hidden="true"> &middot; </span>
              <time dateTime={event.dateTime}>
                <span className="visually-hidden">
                  {formatUtcDateTimeForScreenReader(event.dateTime)}
                </span>
                <span aria-hidden="true">{event.time}</span>
              </time>
              {event.endDateTime && (
                <>
                  <span aria-hidden="true"> - </span>
                  <span className="visually-hidden"> to </span>
                  <time dateTime={event.endDateTime}>
                    <span className="visually-hidden">
                      {formatUtcDateTimeForScreenReader(event.endDateTime)}
                    </span>
                    <span aria-hidden="true">
                      {fromUtcDateTimeToLocalDisplayTime(event.endDateTime)}
                    </span>
                  </time>
                </>
              )}
            </span>
          </span>

          <span className="event-section">
            <span className="event-label">Where</span>
            <span className="event-value">{event.location}</span>
          </span>
        </span>
      </button>

      <div className="event-section event-action">
        <button
          type="button"
          className={`button ${disabled && !event.pending ? 'button-secondary' : 'button-primary'}`}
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
      </div>
    </li>
  )
}

export default EventCard
