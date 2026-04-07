# Test Plan: Adding New Events to Calendar

## Feature Under Test
`CalenderComponent` — adding new calendar events via the modal form.

## Preconditions
- Component is initialized with 3 default events (Event Conf., Meeting, Workshop)
- Modal is closed by default (`isOpen = false`)

---

## Test Cases

### TC-01: Open add-event modal via custom button
- Action: Call `openModal()`
- Expected: `isOpen` becomes `true`, modal fields are empty

### TC-02: Open add-event modal via date selection
- Action: Call `handleDateSelect()` with a `DateSelectArg`
- Expected: `isOpen` is `true`, `eventStartDate` and `eventEndDate` are populated from selection, `eventTitle` and `eventLevel` are empty

### TC-03: Add a new event with all fields populated
- Action: Set `eventTitle`, `eventStartDate`, `eventEndDate`, `eventLevel`, then call `handleAddOrUpdateEvent()`
- Expected:
  - `events` array length increases by 1
  - New event has correct title, start, end, and `extendedProps.calendar`
  - New event has a generated `id`
  - `calendarOptions.events` is updated
  - Modal closes (`isOpen = false`)
  - Form fields are reset

### TC-04: Add a new event with only required fields (title + start date)
- Action: Set `eventTitle` and `eventStartDate` only, call `handleAddOrUpdateEvent()`
- Expected: Event is added with empty `eventEndDate` and `eventLevel`

### TC-05: New event ID is unique
- Action: Add two events in sequence
- Expected: Each event has a distinct `id`

### TC-06: Adding event does not mutate existing events
- Action: Add a new event
- Expected: The 3 original default events remain unchanged in the array

### TC-07: Modal fields reset after adding event
- Action: Add an event, then inspect component state
- Expected: `eventTitle`, `eventStartDate`, `eventEndDate`, `eventLevel` are all empty strings, `selectedEvent` is `null`

### TC-08: calendarOptions.events stays in sync
- Action: Add a new event
- Expected: `calendarOptions.events` reference equals `component.events`
