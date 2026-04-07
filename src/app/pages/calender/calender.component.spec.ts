import { ComponentFixture, TestBed } from '@angular/core/testing';
import { CalenderComponent } from './calender.component';
import { DateSelectArg } from '@fullcalendar/core';

describe('CalenderComponent — Adding New Events', () => {
  let component: CalenderComponent;
  let fixture: ComponentFixture<CalenderComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [CalenderComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(CalenderComponent);
    component = fixture.componentInstance;
    fixture.detectChanges(); // triggers ngOnInit
  });

  it('should create the component', () => {
    expect(component).toBeTruthy();
  });

  it('should initialize with 3 default events', () => {
    expect(component.events.length).toBe(3);
  });

  // TC-01
  it('should open the modal when openModal() is called', () => {
    component.openModal();
    expect(component.isOpen).toBeTrue();
  });

  // TC-02
  it('should populate dates when handleDateSelect is called', () => {
    const selectArg = {
      startStr: '2026-04-10',
      endStr: '2026-04-12',
      start: new Date('2026-04-10'),
      end: new Date('2026-04-12'),
      allDay: true,
      jsEvent: null as any,
      view: {} as any,
    } as DateSelectArg;

    component.handleDateSelect(selectArg);

    expect(component.isOpen).toBeTrue();
    expect(component.eventStartDate).toBe('2026-04-10');
    expect(component.eventEndDate).toBe('2026-04-12');
    expect(component.eventTitle).toBe('');
    expect(component.eventLevel).toBe('');
  });

  // TC-03
  it('should add a new event with all fields populated', () => {
    component.eventTitle = 'Team Standup';
    component.eventStartDate = '2026-04-15';
    component.eventEndDate = '2026-04-16';
    component.eventLevel = 'Primary';

    component.handleAddOrUpdateEvent();

    expect(component.events.length).toBe(4);
    const added = component.events[3];
    expect(added.title).toBe('Team Standup');
    expect(added.start).toBe('2026-04-15');
    expect(added.end).toBe('2026-04-16');
    expect(added.extendedProps.calendar).toBe('Primary');
    expect(added.id).toBeTruthy();
    expect(component.isOpen).toBeFalse();
  });

  // TC-04
  it('should add an event with only title and start date', () => {
    component.eventTitle = 'Quick Note';
    component.eventStartDate = '2026-04-20';

    component.handleAddOrUpdateEvent();

    expect(component.events.length).toBe(4);
    const added = component.events[3];
    expect(added.title).toBe('Quick Note');
    expect(added.start).toBe('2026-04-20');
    expect(added.end).toBe('');
    expect(added.extendedProps.calendar).toBe('');
  });

  // TC-05
  it('should generate unique IDs for new events', (done) => {
    component.eventTitle = 'Event A';
    component.eventStartDate = '2026-05-01';
    component.handleAddOrUpdateEvent();

    // Small delay so Date.now() produces a different value
    setTimeout(() => {
      component.eventTitle = 'Event B';
      component.eventStartDate = '2026-05-02';
      component.handleAddOrUpdateEvent();

      const ids = component.events.map(e => e.id);
      const uniqueIds = new Set(ids);
      expect(uniqueIds.size).toBe(ids.length);
      done();
    }, 5);
  });

  // TC-06
  it('should not mutate existing events when adding a new one', () => {
    const originalFirst = { ...component.events[0] };

    component.eventTitle = 'New One';
    component.eventStartDate = '2026-06-01';
    component.handleAddOrUpdateEvent();

    expect(component.events[0].id).toBe(originalFirst.id);
    expect(component.events[0].title).toBe(originalFirst.title);
  });

  // TC-07
  it('should reset modal fields after adding an event', () => {
    component.eventTitle = 'Temp';
    component.eventStartDate = '2026-07-01';
    component.eventLevel = 'Warning';
    component.handleAddOrUpdateEvent();

    expect(component.eventTitle).toBe('');
    expect(component.eventStartDate).toBe('');
    expect(component.eventEndDate).toBe('');
    expect(component.eventLevel).toBe('');
    expect(component.selectedEvent).toBeNull();
  });

  // TC-08
  it('should keep calendarOptions.events in sync after adding', () => {
    component.eventTitle = 'Sync Check';
    component.eventStartDate = '2026-08-01';
    component.handleAddOrUpdateEvent();

    expect(component.calendarOptions.events).toBe(component.events);
  });

  // TC-09
  it('should close the modal and reset fields when closeModal() is called', () => {
    component.isOpen = true;
    component.eventTitle = 'Leftover';
    component.eventStartDate = '2026-09-01';
    component.eventLevel = 'Danger';

    component.closeModal();

    expect(component.isOpen).toBeFalse();
    expect(component.eventTitle).toBe('');
    expect(component.eventStartDate).toBe('');
    expect(component.eventEndDate).toBe('');
    expect(component.eventLevel).toBe('');
    expect(component.selectedEvent).toBeNull();
  });

  // TC-10
  it('should populate fields when handleEventClick is called', () => {
    const clickInfo = {
      event: {
        id: '2',
        title: 'Meeting',
        startStr: '2026-04-08',
        endStr: '2026-04-09',
        extendedProps: { calendar: 'Success' },
      },
      el: {} as any,
      jsEvent: {} as any,
      view: {} as any,
    } as any;

    component.handleEventClick(clickInfo);

    expect(component.isOpen).toBeTrue();
    expect(component.selectedEvent).toBeTruthy();
    expect(component.selectedEvent!.id).toBe('2');
    expect(component.eventTitle).toBe('Meeting');
    expect(component.eventStartDate).toBe('2026-04-08');
    expect(component.eventEndDate).toBe('2026-04-09');
    expect(component.eventLevel).toBe('Success');
  });

  // TC-11
  it('should update an existing event when selectedEvent is set', () => {
    // Simulate clicking an existing event
    component.selectedEvent = component.events[0];
    component.eventTitle = 'Updated Title';
    component.eventStartDate = '2026-10-01';
    component.eventEndDate = '2026-10-02';
    component.eventLevel = 'Warning';

    component.handleAddOrUpdateEvent();

    const updated = component.events.find(e => e.id === '1');
    expect(updated).toBeTruthy();
    expect(updated!.title).toBe('Updated Title');
    expect(updated!.start).toBe('2026-10-01');
    expect(updated!.end).toBe('2026-10-02');
    expect(updated!.extendedProps.calendar).toBe('Warning');
    expect(component.events.length).toBe(3); // no new event added
  });

  // TC-12
  it('should not change other events when updating one', () => {
    const originalSecond = { ...component.events[1] };

    component.selectedEvent = component.events[0];
    component.eventTitle = 'Changed';
    component.eventStartDate = '2026-11-01';
    component.eventLevel = 'Danger';

    component.handleAddOrUpdateEvent();

    expect(component.events[1].id).toBe(originalSecond.id);
    expect(component.events[1].title).toBe(originalSecond.title);
  });

  // TC-13
  it('should return event HTML from renderEventContent', () => {
    const eventInfo = {
      event: {
        title: 'Test Event',
        extendedProps: { calendar: 'Primary' },
      },
      timeText: '10:00',
    };

    const result = component.renderEventContent(eventInfo);

    expect(result.html).toContain('Test Event');
    expect(result.html).toContain('fc-bg-primary');
    expect(result.html).toContain('10:00');
  });

  // TC-14
  it('should handle renderEventContent when timeText is empty', () => {
    const eventInfo = {
      event: {
        title: 'No Time',
        extendedProps: { calendar: 'Danger' },
      },
      timeText: '',
    };

    const result = component.renderEventContent(eventInfo);

    expect(result.html).toContain('No Time');
    expect(result.html).toContain('fc-bg-danger');
  });

  // TC-15
  it('should initialize calendarsEvents with four category mappings', () => {
    expect(Object.keys(component.calendarsEvents).length).toBe(4);
    expect(component.calendarsEvents['Danger']).toBe('danger');
    expect(component.calendarsEvents['Success']).toBe('success');
    expect(component.calendarsEvents['Primary']).toBe('primary');
    expect(component.calendarsEvents['Warning']).toBe('warning');
  });

  // TC-16
  it('should fall back endDate to startStr when endStr is empty in handleDateSelect', () => {
    const selectArg = {
      startStr: '2026-05-10',
      endStr: '',
      start: new Date('2026-05-10'),
      end: new Date('2026-05-10'),
      allDay: true,
      jsEvent: null as any,
      view: {} as any,
    } as DateSelectArg;

    component.handleDateSelect(selectArg);

    expect(component.eventStartDate).toBe('2026-05-10');
    expect(component.eventEndDate).toBe('2026-05-10');
  });

  // TC-17
  it('should handle renderEventContent when calendar extendedProp is undefined', () => {
    const eventInfo = {
      event: {
        title: 'No Category',
        extendedProps: {},
      },
      timeText: '14:00',
    };

    const result = component.renderEventContent(eventInfo);

    expect(result.html).toContain('No Category');
    expect(result.html).toContain('14:00');
  });

  // TC-18
  it('should add an event with empty title without error', () => {
    component.eventTitle = '';
    component.eventStartDate = '2026-06-15';
    component.eventLevel = 'Success';

    component.handleAddOrUpdateEvent();

    expect(component.events.length).toBe(4);
    const added = component.events[3];
    expect(added.title).toBe('');
  });

  // TC-19
  it('should set handleEventClick endDate to empty string when event has no endStr', () => {
    const clickInfo = {
      event: {
        id: '1',
        title: 'Event Conf.',
        startStr: '2026-04-07',
        endStr: '',
        extendedProps: { calendar: 'Danger' },
      },
      el: {} as any,
      jsEvent: {} as any,
      view: {} as any,
    } as any;

    component.handleEventClick(clickInfo);

    expect(component.eventEndDate).toBe('');
  });

  // ─── New Event Addition — Extended Scenarios ───

  // TC-20: Full add-event flow via date selection → fill fields → submit
  it('should support the full add-event flow: select date, fill fields, submit', () => {
    const selectArg = {
      startStr: '2026-04-20',
      endStr: '2026-04-22',
      start: new Date('2026-04-20'),
      end: new Date('2026-04-22'),
      allDay: true,
      jsEvent: null as any,
      view: {} as any,
    } as DateSelectArg;

    component.handleDateSelect(selectArg);

    // Modal should be open with dates pre-filled
    expect(component.isOpen).toBeTrue();
    expect(component.eventStartDate).toBe('2026-04-20');
    expect(component.eventEndDate).toBe('2026-04-22');

    // User fills in remaining fields
    component.eventTitle = 'Sprint Review';
    component.eventLevel = 'Success';

    component.handleAddOrUpdateEvent();

    expect(component.events.length).toBe(4);
    const added = component.events[3];
    expect(added.title).toBe('Sprint Review');
    expect(added.start).toBe('2026-04-20');
    expect(added.end).toBe('2026-04-22');
    expect(added.extendedProps.calendar).toBe('Success');
    expect(component.isOpen).toBeFalse();
  });

  // TC-21: Adding multiple events sequentially increases the array correctly
  it('should correctly grow the events array when adding multiple events sequentially', () => {
    const titles = ['Alpha', 'Beta', 'Gamma'];
    titles.forEach((title, i) => {
      component.eventTitle = title;
      component.eventStartDate = `2026-07-0${i + 1}`;
      component.eventLevel = 'Primary';
      component.handleAddOrUpdateEvent();
    });

    expect(component.events.length).toBe(6); // 3 initial + 3 new
    expect(component.events[3].title).toBe('Alpha');
    expect(component.events[4].title).toBe('Beta');
    expect(component.events[5].title).toBe('Gamma');
  });

  // TC-22: New events should have allDay set to true
  it('should set allDay to true on newly added events', () => {
    component.eventTitle = 'All Day Check';
    component.eventStartDate = '2026-08-10';
    component.handleAddOrUpdateEvent();

    const added = component.events[component.events.length - 1];
    expect(added.allDay).toBeTrue();
  });

  // TC-23: Each calendar category key maps to its lowercase value
  it('should map each calendarsEvents key to its lowercase equivalent', () => {
    Object.entries(component.calendarsEvents).forEach(([key, value]) => {
      expect(value).toBe(key.toLowerCase());
    });
  });

  // TC-24: Adding an event then updating a different event leaves the added event intact
  it('should not affect a newly added event when a different event is updated', () => {
    // Add a new event
    component.eventTitle = 'Immutable Event';
    component.eventStartDate = '2026-09-01';
    component.eventLevel = 'Warning';
    component.handleAddOrUpdateEvent();

    const addedId = component.events[3].id;

    // Now update an existing event (id '2')
    component.selectedEvent = component.events[1];
    component.eventTitle = 'Updated Meeting';
    component.eventStartDate = '2026-09-05';
    component.eventLevel = 'Danger';
    component.handleAddOrUpdateEvent();

    const addedEvent = component.events.find(e => e.id === addedId);
    expect(addedEvent).toBeTruthy();
    expect(addedEvent!.title).toBe('Immutable Event');
    expect(addedEvent!.extendedProps.calendar).toBe('Warning');
    expect(component.events.length).toBe(4); // 3 original + 1 added, update didn't add
  });

  // TC-25: calendarOptions.events reference is updated after every add
  it('should update calendarOptions.events reference after each add', () => {
    component.eventTitle = 'Ref Check 1';
    component.eventStartDate = '2026-10-01';
    component.handleAddOrUpdateEvent();
    const ref1 = component.calendarOptions.events;

    component.eventTitle = 'Ref Check 2';
    component.eventStartDate = '2026-10-02';
    component.handleAddOrUpdateEvent();
    const ref2 = component.calendarOptions.events;

    // Each add creates a new array via spread, so references should differ
    expect(ref1).not.toBe(ref2);
    expect((ref2 as any[]).length).toBe(5);
  });

  // TC-26: handleDateSelect resets any previously selected event
  it('should clear selectedEvent when handleDateSelect is called', () => {
    // Simulate a prior event click
    component.selectedEvent = component.events[0];
    component.eventTitle = 'Old Title';

    const selectArg = {
      startStr: '2026-11-01',
      endStr: '2026-11-02',
      start: new Date('2026-11-01'),
      end: new Date('2026-11-02'),
      allDay: true,
      jsEvent: null as any,
      view: {} as any,
    } as DateSelectArg;

    component.handleDateSelect(selectArg);

    expect(component.selectedEvent).toBeNull();
    expect(component.eventTitle).toBe('');
  });
});
