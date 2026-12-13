// Event Horizon: interactive event management
// Initial events are stored as an array of objects, sorted by date on render.

const initialEvents = [
  {
    id: 1,
    name: "Community Coding Bootcamp",
    date: "2026-11-30",
    description: "A hands-on beginner bootcamp covering HTML, CSS and JavaScript basics."
  },
  {
    id: 2,
    name: "Web Development Workshop",
    date: "2026-12-20",
    description: "Build a responsive multi-page website with modern CSS layouts and JavaScript."
  },
  {
    id: 3,
    name: "UI/UX Design Seminar",
    date: "2026-12-27",
    description: "Learn practical UI design, colour, spacing and user-friendly layouts."
  },
  {
    id: 4,
    name: "Annual Tech Meetup",
    date: "2027-01-10",
    description: "Meet local developers, share projects and explore new web technologies."
  }
];

let events = [...initialEvents];
let nextId = 5;

const eventForm = document.getElementById("eventForm");
const eventNameInput = document.getElementById("eventName");
const eventDateInput = document.getElementById("eventDate");
const eventDescriptionInput = document.getElementById("eventDescription");
const formWarning = document.getElementById("formWarning");
const eventList = document.getElementById("eventList");
const eventCount = document.getElementById("eventCount");
const emptyMessage = document.getElementById("emptyMessage");
const searchInput = document.getElementById("searchInput");

function escapeHtml(value) {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function parseDate(dateValue) {
  return new Date(`${dateValue}T00:00:00`);
}

function isPast(dateValue) {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  return parseDate(dateValue) < today;
}

function formatDate(dateValue) {
  return parseDate(dateValue).toLocaleDateString("en-GB", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric"
  });
}

function sortEventsByDate(eventArray) {
  return [...eventArray].sort((a, b) => parseDate(a.date) - parseDate(b.date));
}

function renderEvents() {
  const query = searchInput.value.trim().toLowerCase();
  const filteredEvents = sortEventsByDate(events).filter((event) => {
    if (!query) return true;
    const searchableText = `${event.name} ${event.date} ${formatDate(event.date)}`.toLowerCase();
    return searchableText.includes(query);
  });

  eventCount.textContent = `${filteredEvents.length} event${filteredEvents.length === 1 ? "" : "s"} shown`;
  emptyMessage.hidden = filteredEvents.length !== 0;

  eventList.innerHTML = filteredEvents
    .map((event) => {
      const past = isPast(event.date);
      return `
        <article class="event-card${past ? " past" : ""}">
          <span class="event-status">${past ? "Past event" : "Upcoming event"}</span>
          <h3>${escapeHtml(event.name)}</h3>
          <p class="event-date">${formatDate(event.date)}</p>
          <p>${escapeHtml(event.description)}</p>
          <button type="button" class="btn-delete" data-delete-id="${event.id}">Delete</button>
        </article>
      `;
    })
    .join("");
}

eventForm.addEventListener("submit", (submitEvent) => {
  submitEvent.preventDefault();

  const name = eventNameInput.value.trim();
  const date = eventDateInput.value;
  const description = eventDescriptionInput.value.trim();

  // Validate the form: all fields are required.
  if (!name || !date || !description) {
    formWarning.hidden = false;
    return;
  }

  formWarning.hidden = true;

  events.push({
    id: nextId,
    name,
    date,
    description
  });
  nextId += 1;

  renderEvents();
  eventForm.reset();
  eventNameInput.focus();
});

// Delete an event from the list using event delegation.
eventList.addEventListener("click", (clickEvent) => {
  const deleteButton = clickEvent.target.closest("[data-delete-id]");
  if (!deleteButton) return;

  const eventId = Number(deleteButton.dataset.deleteId);
  events = events.filter((event) => event.id !== eventId);
  renderEvents();
});

// Filter events by name or date as the user types.
searchInput.addEventListener("input", renderEvents);

renderEvents();