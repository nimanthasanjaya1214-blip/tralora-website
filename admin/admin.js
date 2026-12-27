document.addEventListener("DOMContentLoaded", function () {

    const bookingMessage = document.getElementById("bookingMessage");
    const bookingContainer = document.getElementById("bookingContainer");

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

                bookingItem.innerHTML = `
                    <p><strong>ID:</strong> ${booking.id}</p>
                    <p><strong>Start:</strong> ${booking.start_date}</p>
                    <p><strong>End:</strong> ${booking.end_date}</p>
                    <p><strong>Status:</strong> ${booking.status}</p>
                    <hr>
                `;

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
    loadBookings();

});