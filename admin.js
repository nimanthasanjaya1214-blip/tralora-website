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

    loadBookings();

});