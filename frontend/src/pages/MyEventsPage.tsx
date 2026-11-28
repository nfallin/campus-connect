import type { Event } from '../types'
import EventCard from '../components/EventCard'
import './EventsPage.css'

type MyEventsPageProps = {
  events: Event[]
  rsvpLoading: number[]
  disabled: boolean
  onRemoveRSVP: (eventId: number) => void
  onSignIn: () => void
  onOpenEvent: (event: Event) => void
}

function MyEventsPage({
  events,
  rsvpLoading,
  disabled,
  onRemoveRSVP,
  onSignIn,
  onOpenEvent,
}: MyEventsPageProps) {
  return (
    <main className="events-page" id="main-content" tabIndex={-1}>
      <h1 className="events-heading" tabIndex={-1}>My Events</h1>

      {disabled ? (
        <p  className="events-empty">
          Please sign in to see your events.
        </p>
      ) : events.length === 0 ? (
        <p className="events-empty">
          You haven't registered for any events yet.
        </p>
      ) : (
        <ul className="events-list">
          {events.map((event) => (
            <EventCard
              key={event.id}
              event={event}
              hasRSVPed={true}
              isLoading={rsvpLoading.includes(event.id)}
              disabled={disabled}
              onRSVP={() => {}}
              onRemoveRSVP={() => onRemoveRSVP(event.id)}
              onSignIn={onSignIn}
              onOpen={() => onOpenEvent(event)}
            />
          ))}
        </ul>
      )}
    </main>
  )
}

export default MyEventsPage