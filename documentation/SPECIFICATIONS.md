# Campus Connect System Specifications

## Functional Specifications

### Events
- The frontend must allow event creation and editing with title, date, start time, optional end time, location, optional organization name, description, optional contact email, optional website, and up to five interest tags.
- The frontend must reject missing required fields and display the complete set of applicable validation errors.
- Event dates must be valid, not before the current date, and not more than six calendar months in the future.
- Start times must be valid and in the future.
- When an end time is provided, it must be at least 30 minutes after the start time.
- The frontend and backend must enforce the event field limits: 75 characters for title, 50 for organization, 50 for location, 500 for description, 30 for contact email, and 60 for website.
- The frontend must validate contact emails with an `X@Y.Z`pattern and websites with a valid URL pattern.
- Event names must be unique; creation or renaming to an existing name must return a conflict and produce a visible error.
- Newly created events must be stored in a pending state.
- Pending events must be excluded from public event lists and detail/calendar requests; only the host may view pending events.
- The host, and only the host, may edit or delete an event.
- Deleting an event must remove the event and all of its registrations.
- Event interest tags must come from the backend's supported catalog and must not contain duplicates.
- The frontend must display event title, date, start and end time, location, description, organization, interests, contact email, and website.
- Event contact links must be functional.
- Registration requires a non-empty username, valid email address, and password of at least eight characters.
- Usernames and email addresses must be unique.
- Protected API operations related to events must require authentication with a user account.
- Logging out must clear signed-in state.
- Users must only be able to manage their own RSVP registrations, event creations, event edits, and event deletions.
- The API must follow the HTTP methods, paths, JSON fields, and status codes in `API.md`.

## Non-Functional Specifications
- The frontend must load the event list within three seconds when the backend is running and reachable.
- Event create, edit, delete, sign-in, and RSVP operations must complete within three seconds under normal reachable-backend conditions.
- The frontend layout must be usable on convential 16:9 laptop and desktop computers.
- Event cards and controls must be keyboard accessible, and dialogs and search controls must expose appropriate accessibility labels and roles.
- The backend must return appropriate API responses within three seconds under normal operation.