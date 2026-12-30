
let events = JSON.parse(
    localStorage.getItem("collegeEvents")
) || [];

let registrations = JSON.parse(
    localStorage.getItem("eventRegistrations")
) || [];

const eventForm = document.getElementById("eventForm");
const registrationForm = document.getElementById("registrationForm");
const eventList = document.getElementById("eventList");
const registrationTable = document.getElementById("registrationTable");

function saveData() {
    localStorage.setItem("collegeEvents", JSON.stringify(events));
    localStorage.setItem(
        "eventRegistrations",
        JSON.stringify(registrations)
    );
}

// Add or update event
eventForm.addEventListener("submit", function(e) {
    e.preventDefault();

    const id = document.getElementById("editId").value;

    const event = {
        id: id || Date.now().toString(),
        name: document.getElementById("eventName").value.trim(),
        category: document.getElementById("category").value,
        date: document.getElementById("eventDate").value,
        time: document.getElementById("eventTime").value,
        venue: document.getElementById("venue").value.trim(),
        capacity: Number(document.getElementById("capacity").value),
        description: document.getElementById("description").value.trim()
    };

    if (event.capacity < 1 ||
        !Number.isInteger(event.capacity)) {
        alert("Enter a valid participant capacity.");
        return;
    }

    const registeredCount = registrations.filter(
        r => r.eventId === id
    ).length;

    if (id && event.capacity < registeredCount) {
        alert("Capacity cannot be less than existing registrations.");
        return;
    }

    if (id) {
        const index = events.findIndex(item => item.id === id);

        if (index !== -1) {
            events[index] = event;
        }

        alert("Event updated successfully!");
    } else {
        events.push(event);
        alert("Event added successfully!");
    }

    saveData();
    displayEvents();
    resetEventForm();
});

// Display events
function displayEvents(data = events) {
    eventList.innerHTML = "";

    if (data.length === 0) {
        const message = document.createElement("p");
        message.className = "empty-message";
        message.textContent = "No events available.";
        eventList.appendChild(message);
    }

    data.forEach(event => {
        const count = registrations.filter(
            r => r.eventId === event.id
        ).length;

        const card = document.createElement("div");
        card.className = "event-card";

        const title = document.createElement("h3");
        title.textContent = event.name;

        const details = [
            "Category: " + event.category,
            "Date: " + event.date,
            "Time: " + event.time,
            "Venue: " + event.venue,
            "Participants: " + count + "/" + event.capacity,
            "Description: " + event.description
        ];

        card.appendChild(title);

        details.forEach(detail => {
            const p = document.createElement("p");
            p.textContent = detail;
            card.appendChild(p);
        });

        const actions = document.createElement("div");
        actions.className = "actions";

        const registerButton = document.createElement("button");
        registerButton.className = "register-btn";
        registerButton.textContent = "Register";
        registerButton.disabled = count >= event.capacity;

        registerButton.onclick = () => {
            document.getElementById("selectedEvent").value = event.id;

            document.querySelector(".registration-section")
                .scrollIntoView({ behavior: "smooth" });
        };

        const editButton = document.createElement("button");
        editButton.className = "edit-btn";
        editButton.textContent = "Edit";
        editButton.onclick = () => editEvent(event.id);

        const deleteButton = document.createElement("button");
        deleteButton.className = "delete-btn";
        deleteButton.textContent = "Delete";
        deleteButton.onclick = () => deleteEvent(event.id);

        actions.append(registerButton, editButton, deleteButton);
        card.appendChild(actions);

        eventList.appendChild(card);
    });

    updateDashboard();
    updateEventOptions();
}

// Update dashboard
function updateDashboard() {
    document.getElementById("totalEvents").textContent =
        events.length;

    document.getElementById("totalRegistrations").textContent =
        registrations.length;
}

// Update registration dropdown
function updateEventOptions() {
    const select = document.getElementById("selectedEvent");
    const previousValue = select.value;

    select.innerHTML = "";

    const defaultOption = document.createElement("option");
    defaultOption.value = "";
    defaultOption.textContent = "Choose Event";
    select.appendChild(defaultOption);

    events.forEach(event => {
        const count = registrations.filter(
            r => r.eventId === event.id
        ).length;

        if (count < event.capacity) {
            const option = document.createElement("option");
            option.value = event.id;
            option.textContent = event.name;
            select.appendChild(option);
        }
    });

    if ([...select.options].some(
        option => option.value === previousValue
    )) {
        select.value = previousValue;
    }
}

// Register student
registrationForm.addEventListener("submit", function(e) {
    e.preventDefault();

    const name = document.getElementById("studentName")
        .value.trim();

    const roll = document.getElementById("rollNumber")
        .value.trim();

    const email = document.getElementById("studentEmail")
        .value.trim();

    const eventId = document.getElementById("selectedEvent").value;

    const event = events.find(item => item.id === eventId);

    if (!event) {
        alert("Please select a valid event.");
        return;
    }

    const count = registrations.filter(
        r => r.eventId === eventId
    ).length;

    if (count >= event.capacity) {
        alert("Sorry! Event registration is full.");
        return;
    }

    const duplicate = registrations.some(r =>
        r.eventId === eventId &&
        r.roll.toLowerCase() === roll.toLowerCase()
    );

    if (duplicate) {
        alert("This student is already registered for this event!");
        return;
    }

    const registration = {
        id: Date.now().toString(),
        name,
        roll,
        email,
        eventId
    };

    registrations.push(registration);

    saveData();

    registrationForm.reset();

    displayEvents();
    displayRegistrations();

    alert("Student registered successfully!");
});

// Display registrations
function displayRegistrations() {
    registrationTable.innerHTML = "";

    registrations.forEach(registration => {
        const event = events.find(
            e => e.id === registration.eventId
        );

        const row = document.createElement("tr");

        const values = [
            registration.name,
            registration.roll,
            registration.email,
            event ? event.name : "Event removed"
        ];

        values.forEach(value => {
            const td = document.createElement("td");
            td.textContent = value;
            row.appendChild(td);
        });

        const actionCell = document.createElement("td");

        const deleteButton = document.createElement("button");
        deleteButton.textContent = "Delete";
        deleteButton.className = "delete-btn";

        deleteButton.onclick = () => {
            deleteRegistration(registration.id);
        };

        actionCell.appendChild(deleteButton);
        row.appendChild(actionCell);

        registrationTable.appendChild(row);
    });
}

// Edit event
function editEvent(id) {
    const event = events.find(item => item.id === id);

    if (!event) return;

    document.getElementById("editId").value = event.id;
    document.getElementById("eventName").value = event.name;
    document.getElementById("category").value = event.category;
    document.getElementById("eventDate").value = event.date;
    document.getElementById("eventTime").value = event.time;
    document.getElementById("venue").value = event.venue;
    document.getElementById("capacity").value = event.capacity;
    document.getElementById("description").value = event.description;

    document.getElementById("formTitle").textContent =
        "Update Event";

    document.getElementById("submitBtn").textContent =
        "Update Event";

    document.getElementById("cancelBtn").hidden = false;

    window.scrollTo({ top: 0, behavior: "smooth" });
}

// Delete event
function deleteEvent(id) {
    if (confirm("Are you sure you want to delete this event?")) {
        events = events.filter(event => event.id !== id);

        // Remove registrations associated with this event
        registrations = registrations.filter(
            registration => registration.eventId !== id
        );

        saveData();

        displayEvents();
        displayRegistrations();

        alert("Event and its registrations deleted successfully!");
    }
}

// Delete registration
function deleteRegistration(id) {
    if (confirm("Delete this registration?")) {
        registrations = registrations.filter(
            registration => registration.id !== id
        );

        saveData();

        displayEvents();
        displayRegistrations();

        alert("Registration deleted successfully!");
    }
}

// Reset event form
function resetEventForm() {
    eventForm.reset();

    document.getElementById("editId").value = "";

    document.getElementById("formTitle").textContent =
        "Add New Event";

    document.getElementById("submitBtn").textContent =
        "Add Event";

    document.getElementById("cancelBtn").hidden = true;
}

// Cancel editing
document.getElementById("cancelBtn").addEventListener(
    "click",
    resetEventForm
);

// Search events
document.getElementById("search").addEventListener(
    "input",
    function() {
        const keyword = this.value.toLowerCase();

        const filteredEvents = events.filter(event =>
            event.name.toLowerCase().includes(keyword) ||
            event.category.toLowerCase().includes(keyword)
        );

        displayEvents(filteredEvents);
    }
);

// Initial loading
displayEvents();
displayRegistrations();
