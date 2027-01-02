
document.addEventListener("DOMContentLoaded", function () {

    const bookingMessage = document.getElementById("bookingMessage");
    const bookingContainer = document.getElementById("bookingContainer");

    // LOAD BOOKINGS

    async function loadBookings() {

        try {

            const response = await fetch("/api/admin/bookings");

            if (!response.ok) {
                throw new Error("Unable to load bookings.");
            }

            const data = await response.json();

            if (!data.success) {
                throw new Error("Booking data unavailable.");
            }

            bookingMessage.textContent = "";
            bookingContainer.innerHTML = "";

            data.bookings.forEach(function (booking) {

                const bookingItem = document.createElement("div");
                bookingItem.classList.add("booking-item");

                const details = document.createElement("div");

                details.innerHTML = `
                    <p><strong>ID:</strong> ${booking.id}</p>
                    <p><strong>Start:</strong> ${booking.start_date}</p>
                    <p><strong>End:</strong> ${booking.end_date}</p>
                    <p><strong>Status:</strong> ${booking.status}</p>
                    <hr>
                `;

                // EDIT BUTTON

                const editButton = document.createElement("button");
                editButton.textContent = "Edit";

                editButton.addEventListener("click", function () {

                    document.getElementById("editBookingId").value = booking.id;
                    document.getElementById("editStartDate").value = booking.start_date;
                    document.getElementById("editEndDate").value = booking.end_date;
                    document.getElementById("editBookingStatus").value = booking.status;

                    document.getElementById("editBookingSection").style.display = "block";

                    document.getElementById("editBookingSection").scrollIntoView({
                        behavior: "smooth"
                    });

                });

                // DELETE BUTTON

                const deleteButton = document.createElement("button");
                deleteButton.textContent = "Delete";

                deleteButton.addEventListener("click", async function () {

                    const confirmed = confirm(
                        "Are you sure you want to delete this booking?"
                    );

                    if (!confirmed) {
                        return;
                    }

                    try {

                        const response = await fetch(
                            `/api/admin/bookings/${booking.id}`,
                            {
                                method: "DELETE"
                            }
                        );

                        const data = await response.json();

                        if (!response.ok) {
                            alert(data.message || "Unable to delete booking.");
                            return;
                        }

                        alert("Booking deleted successfully!");

                        loadBookings();

                    } catch (error) {

                        alert("Something went wrong. Please try again.");
                        console.error(error);

                    }

                });

                bookingItem.appendChild(details);
                bookingItem.appendChild(editButton);
                bookingItem.appendChild(deleteButton);

                bookingContainer.appendChild(bookingItem);

            });

            if (data.bookings.length === 0) {
                bookingMessage.textContent = "No bookings found.";
            }

        } catch (error) {

            bookingMessage.textContent = "Unable to load bookings.";
            console.error(error);

        }

    }

    // ADD BOOKING FORM

    const bookingForm = document.getElementById("bookingForm");

    bookingForm.addEventListener("submit", async function (event) {

        event.preventDefault();

        const startDate = document.getElementById("startDate").value;
        const endDate = document.getElementById("endDate").value;
        const status = document.getElementById("bookingStatus").value;

        try {

            const response = await fetch("/api/admin/bookings", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    start_date: startDate,
                    end_date: endDate,
                    status: status
                })
            });

            const data = await response.json();

            if (!response.ok) {
                alert(data.message || "Unable to add booking.");
                return;
            }

            alert("Booking added successfully!");

            bookingForm.reset();

            loadBookings();

        } catch (error) {

            alert("Something went wrong. Please try again.");
            console.error(error);

        }

    });

    // EDIT BOOKING FORM

    const editBookingForm = document.getElementById("editBookingForm");

    editBookingForm.addEventListener("submit", async function (event) {

        event.preventDefault();

        const bookingId = document.getElementById("editBookingId").value;
        const startDate = document.getElementById("editStartDate").value;
        const endDate = document.getElementById("editEndDate").value;
        const status = document.getElementById("editBookingStatus").value;

        try {

            const response = await fetch(
                `/api/admin/bookings/${bookingId}`,
                {
                    method: "PUT",
                    headers: {
                        "Content-Type": "application/json"
                    },
                    body: JSON.stringify({
                        start_date: startDate,
                        end_date: endDate,
                        status: status
                    })
                }
            );

            const data = await response.json();

            if (!response.ok) {
                alert(data.message || "Unable to update booking.");
                return;
            }

            alert("Booking updated successfully!");

            editBookingForm.reset();

            document.getElementById("editBookingSection").style.display = "none";

            loadBookings();

        } catch (error) {

            alert("Something went wrong. Please try again.");
            console.error(error);

        }

    });

    // CANCEL EDITING

    document.getElementById("cancelEdit").addEventListener("click", function () {

        editBookingForm.reset();

        document.getElementById("editBookingSection").style.display = "none";

    });

    // INITIAL LOAD

    loadBookings();

});
