import type { Event } from '../types'
import EventCard from '../components/EventCard'
import './EventsPage.css'

type EventsPageProps = {
  events: Event[]
  rsvpedEventIds: number[]
  rsvpLoading: number[]
  disabled: boolean
  onRSVP: (eventId: number) => void
  onRemoveRSVP: (eventId: number) => void
  onOpenEvent: (event: Event) => void
}

function EventsPage({
  events,
  rsvpedEventIds,
  rsvpLoading,
  disabled,
  onRSVP,
  onRemoveRSVP,
  onOpenEvent,
}: EventsPageProps) {
  return (
    <main className="events-page">
      <div className="events-page-heading">
        <div>
          <h1 className="events-heading">Browse events</h1>
          <p className="events-count">
            {events.length} {events.length === 1 ? 'event' : 'events'}
          </p>
        </div>
      </div>

      {events.length === 0 ? (
        <p className="events-empty">No events yet.</p>
      ) : (
        <ul className="events-list">
          {events.map((event) => (
            <EventCard
              key={event.id}
              event={event}
              hasRSVPed={rsvpedEventIds.includes(event.id)}
              isLoading={rsvpLoading.includes(event.id)}
              disabled={disabled}
              onRSVP={() => onRSVP(event.id)}
              onRemoveRSVP={() => onRemoveRSVP(event.id)}
              onOpen={() => onOpenEvent(event)}
            />
          ))}
        </ul>
      )}
    </main>
  )
}

export default EventsPage