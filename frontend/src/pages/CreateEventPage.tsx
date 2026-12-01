import EventForm from '../components/EventForm'
import type { EventFormData } from '../components/EventForm'

type CreateEventPageProps = {
  onSubmit: (data: EventFormData) => Promise<void>
  disabled?: boolean
}

function CreateEventPage({ onSubmit, disabled = false }: CreateEventPageProps) {
  return (
    <main id="main-content" className="create-event-page" tabIndex={-1}>
      <h1 id="create-event-title" tabIndex={-1}>Create an event</h1>
      <EventForm onSubmit={onSubmit} disabled={disabled} />
    </main>
  )
}

export default CreateEventPage