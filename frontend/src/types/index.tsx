export type User = {
  id: number
  username: string
  email: string
}

export type AuthResponse = {
  user: User
  token: string
}

export type EventInterest = string

export type Event = {
  id: number
  pending: boolean
  title: string
  dateTime: string
  endDateTime?: string | null
  endTime?: string
  date: string
  time: string
  location: string
  clubName: string
  description: string
  contactEmail: string
  website: string
  hasImage: boolean
  imageVersion?: number
  hostUserId: number
  interests: EventInterest[]
}

export type EventResponse = {
  id: number
  pending: boolean
  name: string
  dateTime: string
  endDateTime?: string | null
  location: string
  clubName: string
  description: string
  host?: User
  contactEmail: string
  websiteURL: string
  hasImage: boolean
  attendeeCount: number
  hostUserId: number
  interests: EventInterest[]
}

export type RSVPResponse = {
  events: EventResponse[]
}

export type Page = 'login' | 'create' | 'events' | 'rsvps'
