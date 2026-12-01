import { useEffect, useState } from 'react'
import { api, clearAuthToken, setAuthToken } from './lib/api'
import {
  sortEventsChronologically,
  toUtcDateTime,
  toUtcDateTimeFromLocalTime,
} from './lib/eventDateTime'
import { fromEventResponse } from './lib/eventMappers'
import './App.css'

import type { Event, EventResponse, User, AuthResponse, RSVPResponse, Page } from './types'
import type { EventFormData } from './components/EventForm'

import AppHeader from './components/AppHeader'
import LoginPage from './pages/LoginPage'
import EventsPage from './pages/EventsPage'
import CreateEventPage from './pages/CreateEventPage'
import MyEventsPage from './pages/MyEventsPage'
import EventDetails from './components/EventDetails'


function getPageFromHash(): Page {
  switch (window.location.hash) {
    case '#login':
      return 'login'
    case '#events':
      return 'events'
    case '#create':
      return 'create'
    case '#rsvps':
      return 'rsvps'
    default:
      return 'login'
  }
}

function App() {
  
  const [page, setPage] = useState<Page>(getPageFromHash)

  const [currentUser, setCurrentUser] = useState<User | null>(null)

  const [events, setEvents] = useState<Event[]>([])
  
  const [rsvpedEventIds, setRsvpedEventIds] = useState<number[]>([])
  const [rsvpLoading, setRsvpLoading] = useState<number[]>([])
  const [selectedEvent, setSelectedEvent] = useState<Event | null>(null)

  const handleDownloadCalendar = async (event: Event) => {
    try {
      const blob = await api.download(`/events/${event.id}/calendar`)
      const url = URL.createObjectURL(blob)
      const link = document.createElement('a')
      link.href = url
      link.download = `${event.title.replace(/[\\/:*?"<>|]/g, '_')}.ics`
      link.click()
      URL.revokeObjectURL(url)
    } catch (err) {
      console.error('Failed to download calendar event', err)
      alert('Unable to download the calendar event. Please try again.')
    }
  }

  useEffect(() => {
    const handleHashChange = () => setPage(getPageFromHash())

    window.addEventListener('hashchange', handleHashChange)

    api.get<{ events: EventResponse[] }>('/events').then(
      (data) => {
        setEvents(
          sortEventsChronologically(data.events.map(fromEventResponse))
        )

        api.get<User>('/users/me').then(
          (user) => {
            setCurrentUser(user)
            return api.get<RSVPResponse>(`/users/${user.id}/rsvps`)
          },
        ).then(
          (data) => data && setRsvpedEventIds(data.events.map((event) => event.id)),
          () => clearAuthToken(),
        )
      },
      (err) => console.error('Failed to load events', err),
    )

    return () => window.removeEventListener('hashchange', handleHashChange)
  }, [])

  useEffect(() => {
    if (!currentUser && (page === 'create' || page === 'rsvps')) {
      window.location.hash = '#login'
    } else if (currentUser && page === 'login') {
      window.location.hash = '#events'
    }
  }, [currentUser, page])

  const handleLogin = async (identifier: string, password: string) => {
    const result = await api.post<AuthResponse>('/users/login', {
      identifier,
      password,
    })
    setAuthToken(result.token)

    const eventData = await api.get<{ events: EventResponse[] }>('/events')
    setEvents(sortEventsChronologically(eventData.events.map(fromEventResponse)))

    const rsvpData = await api.get<RSVPResponse>(
      `/users/${result.user.id}/rsvps`
    )

    setRsvpedEventIds(
      rsvpData.events.map((event) => event.id)
    )

    setCurrentUser(result.user)
    window.location.hash = '#events'
  }

  const handleRegister = async (username: string, email: string, password: string) => {
    const result = await api.post<AuthResponse>('/users/register', {
      username,
      email,
      password,
    })
    setAuthToken(result.token)
    setCurrentUser(result.user)
    window.location.hash = '#events'
  }

  const handleLogout = () => {
    clearAuthToken()
    setCurrentUser(null)
    setRsvpedEventIds([])
    setRsvpLoading([])

    window.location.hash = '#login'
  }


  const handleCreate = async (formData: EventFormData) => {
    if (!currentUser) {
      throw new Error('Please log in before creating an event.')
    }
  
    const created = await api.post<EventResponse>('/events', {
      name: formData.title.trim(),
      dateTime: toUtcDateTime(
        formData.date,
        formData.hour,
        formData.minute,
        formData.period,
      ),
      endDateTime: formData.endTime
        ? toUtcDateTimeFromLocalTime(formData.date, formData.endTime)
        : null,
      location: formData.location.trim(),
      clubName: formData.clubName.trim(),
      description: formData.description.trim(),
      contactEmail: formData.contactEmail.trim(),
      websiteURL: formData.website.trim(),
      interests: formData.interests,
    })
  
    let imageUploadFailed = false
  
    if (formData.imageFile) {
      try {
        await api.uploadEventImage(created.id, formData.imageFile)
      } catch (err) {
        console.error('Event created, but image upload failed', err)
        imageUploadFailed = true
      }
    }
  
    const event = fromEventResponse(created)

    if (formData.imageFile && !imageUploadFailed) {
      event.hasImage = true
      event.imageVersion = Date.now()
    }
  
    setEvents((prev) =>
      sortEventsChronologically([...prev, event])
    )
  
    window.location.hash = '#events'
  
    if (imageUploadFailed) {
      alert(
        'Your event was created, but its image could not be uploaded. You can try adding it again by editing the event.',
      )
    }
  }


  const handleRSVP = async (eventId: number) => {
    if (!currentUser || rsvpLoading.includes(eventId)) return

    setRsvpLoading((prev) => [...prev, eventId])

    try {
      await api.post(
        `/users/${currentUser.id}/rsvps/${eventId}`
      )

      setRsvpedEventIds((prev) =>
        prev.includes(eventId) ? prev : [...prev, eventId]
      )
    } catch (err) {
      console.error('Failed to register for event', err)
      alert('Unable to register. Please try again.')
    } finally {
      setRsvpLoading((prev) =>
        prev.filter((id) => id !== eventId)
      )
    }
  }

  const handleRemoveRSVP = async (eventId: number) => {
    if (!currentUser || rsvpLoading.includes(eventId)) return

    setRsvpLoading((prev) => [...prev, eventId])

    try {
      await api.delete(
        `/users/${currentUser.id}/rsvps/${eventId}`
      )

      setRsvpedEventIds((prev) =>
        prev.filter((id) => id !== eventId)
      )
    } catch (err) {
      console.error('Failed to cancel event registration', err)
      alert('Unable to cancel registration. Please try again.')
    } finally {
      setRsvpLoading((prev) =>
        prev.filter((id) => id !== eventId)
      )
    }
  }

  
  const handleUpdate = async (eventId: number, formData: EventFormData) => {
    const updated = await api.patch<EventResponse>(`/events/${eventId}`, {
      name: formData.title.trim(),
      dateTime: toUtcDateTime(
        formData.date,
        formData.hour,
        formData.minute,
        formData.period,
      ),
      endDateTime: formData.endTime
        ? toUtcDateTimeFromLocalTime(formData.date, formData.endTime)
        : '',
      location: formData.location.trim(),
      clubName: formData.clubName.trim(),
      description: formData.description.trim(),
      contactEmail: formData.contactEmail.trim(),
      websiteURL: formData.website.trim(),
      interests: formData.interests,
    })
  
    let imageChangeFailed = false
    let imageChanged = false
  
    try {
      if (formData.imageFile) {
        await api.uploadEventImage(eventId, formData.imageFile)
        imageChanged = true
      } else if (formData.removeImage) {
        await api.deleteEventImage(eventId)
        imageChanged = true
      }
    } catch (err) {
      console.error('Event updated, but image change failed', err)
      imageChangeFailed = true
    }
  
    const event = fromEventResponse(updated)

    if (formData.imageFile && !imageChangeFailed) {
      event.hasImage = true
    } else if (formData.removeImage && !imageChangeFailed) {
      event.hasImage = false
    }
    if (imageChanged && !imageChangeFailed) {
      event.imageVersion = Date.now()
    }
  
    setEvents((prev) =>
      sortEventsChronologically(
        prev.map((current) =>
          current.id === event.id ? event : current
        )
      ),
    )
  
    setSelectedEvent(event)
  
    if (imageChangeFailed) {
      alert(
        'Your event details were updated, but the image could not be changed. Please try again.',
      )
    }
  }

  const handleCancelEvent = async (eventId: number) => {
    await api.delete(`/events/${eventId}`)
    setEvents((prev) => prev.filter((event) => event.id !== eventId))
    setRsvpedEventIds((prev) => prev.filter((id) => id !== eventId))
    setSelectedEvent(null)
  }

  const visiblePage =
    !currentUser && (page === 'create' || page === 'rsvps')
      ? 'login'
      : currentUser && page === 'login'
        ? 'events'
        : page

  return (
    <div className="page">
      <AppHeader
        page={visiblePage}
        currentUser={currentUser}
        onLogout={handleLogout}
      />


      {visiblePage === 'login' ? (
        <LoginPage onLogin={handleLogin} onRegister={handleRegister} />
      ) : visiblePage === 'create' ? (
        <CreateEventPage
          disabled={!currentUser}
          onSubmit={handleCreate}
        />
      ) : visiblePage === 'rsvps' ? (
        <MyEventsPage
          events={events.filter((event) =>
            rsvpedEventIds.includes(event.id)
          )}
          onRemoveRSVP={handleRemoveRSVP}
          onSignIn={() => { window.location.hash = '#login' }}
          onOpenEvent={setSelectedEvent}
          rsvpLoading={rsvpLoading}
          disabled={!currentUser}
        />
      ) : (
        <EventsPage
          events={events}
          rsvpedEventIds={rsvpedEventIds}
          rsvpLoading={rsvpLoading}
          onRSVP={handleRSVP}
          onRemoveRSVP={handleRemoveRSVP}
          onSignIn={() => { window.location.hash = '#login' }}
          onOpenEvent={setSelectedEvent}
          disabled={!currentUser}
        />
      )}

      {selectedEvent && (
        <EventDetails
          event={selectedEvent}
          hasRSVPed={rsvpedEventIds.includes(selectedEvent.id)}
          isLoading={rsvpLoading.includes(selectedEvent.id)}
          disabled={!currentUser}
          isOwner={currentUser?.id === selectedEvent.hostUserId}
          onRSVP={() => handleRSVP(selectedEvent.id)}
          onRemoveRSVP={() => handleRemoveRSVP(selectedEvent.id)}
          onSignIn={() => { window.location.hash = '#login' }}
          onSave={(data) => handleUpdate(selectedEvent.id, data)}
          onCancelEvent={() => handleCancelEvent(selectedEvent.id)}
          onClose={() => setSelectedEvent(null)}
          onDownloadCalendar={() => handleDownloadCalendar(selectedEvent)}
        />
      )}
    </div>
  )
}

export default App
