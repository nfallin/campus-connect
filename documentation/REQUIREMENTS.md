# User Requirements

## Discover:
- A user should be able to view approved campus events without creating an account.
- A user should be able to view approved events in the event list.
- A user should be able to search events by title, club, location, description, contact email, website, date, time, interests, or approval status.
- A user should be able to filter events by club, location, interest, approval status, and start or end date.
- A user should be able to sort events by start date, end date, title, club, location, interest, or approval status, in ascending or descending order.
- A user should be able to see the number of events matching the current search and filters.
- A user should be able to clear active search and filters.
- A user should see a message when no events exist or when no events match the search and filters.

## Inspect
- A user should be able to open an event from the list and see its title, start time, location, and description.
A user should be able to open an event from the list and see its optional end time, organization, interest, contact email, and website if they were provided by the creator.
- A user should be able to open event contact websites and email links when they are provided.
- A user should be able to download an approved event as an iCalendar (`.ics`) file for use in a calendar application.

## Connect
- A user should be able to create an account with a username, email address, and password of at least eight characters.
- A user should be able to log in with either a username or email address and a password.
- A signed-in user should remain signed in across page refreshes until they log out or the stored session token becomes invalid.
- A signed-in user should be able to log out at any time.

## Manage
- A signed-in user should be able to register for an approved event.
- A signed-in user should be able to cancel an existing event registration.
- A signed-in user should be able to view only the events for which they are registered.
- A signed-in user should see a message when their registered-events list is empty.
- A signed-in user should not be able to manage another user's registrations.

## Host
- A signed-in user should be able to create an event with a title, date, start time, location, and description.
- A user should be able to optionally provide an organization name, end time, contact email, website, and up to five interest tags.
- A user should see all missing or invalid fields when attempting to submit an incomplete or invalid event.
- A user should be able to edit their own event.
- A user should be able to delete their own event, including removing its registrations.
- A host should see validation errors when event creation or editing fails.