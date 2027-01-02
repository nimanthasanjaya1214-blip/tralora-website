export default {
    async fetch(request, env) {

        const url = new URL(request.url);
        // Get booking dates from database
        if (url.pathname === "/api/bookings" && request.method === "GET") {

            try {

                const result = await env.DB
                    .prepare("SELECT start_date, end_date, status FROM bookings")
                    .all();

                return Response.json({
                    success: true,
                    bookings: result.results
                });

            } catch (error) {

                return Response.json({
                    success: false,
                    error: error.message
                }, { status: 500 });

            }
        }
        // ADMIN BOOKING MANAGEMENT API
        // Protected by Cloudflare Access
        // Get all bookings for admin dashboard
        if (url.pathname === "/api/admin/bookings" && request.method === "GET") {

            try {

                const result = await env.DB
                    .prepare(`
                SELECT id, start_date, end_date, status, created_at
                FROM bookings
                ORDER BY start_date
            `)
                    .all();

                return Response.json({
                    success: true,
                    bookings: result.results
                });

            } catch (error) {

                return Response.json({
                    success: false,
                    error: "Unable to load bookings."
                }, { status: 500 });

            }
        }
        // Add a new booking
        if (url.pathname === "/api/admin/bookings" && request.method === "POST") {

            try {

                const data = await request.json();

                const { start_date, end_date, status } = data;

                const validStatuses = ["reserved", "enquiry", "unavailable"];

                const isValidDate = date => {
                    if (typeof date !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(date)) {
                        return false;
                    }

                    const parsed = new Date(date + "T00:00:00Z");

                    return !Number.isNaN(parsed.getTime()) &&
                        parsed.toISOString().slice(0, 10) === date;
                };

                if (
                    !isValidDate(start_date) ||
                    !isValidDate(end_date) ||
                    end_date < start_date ||
                    !validStatuses.includes(status)
                ) {
                    return Response.json({
                        success: false,
                        message: "Please provide valid dates and booking status."
                    }, { status: 400 });
                }

                // Check for overlapping bookings
                const overlap = await env.DB
                    .prepare(`
                SELECT id FROM bookings
                WHERE start_date <= ? AND end_date >= ?
            `)
                    .bind(end_date, start_date)
                    .first();

                if (overlap) {
                    return Response.json({
                        success: false,
                        message: "These dates overlap an existing booking."
                    }, { status: 409 });
                }

                await env.DB
                    .prepare(`
                INSERT INTO bookings (start_date, end_date, status)
                VALUES (?, ?, ?)
            `)
                    .bind(start_date, end_date, status)
                    .run();

                return Response.json({
                    success: true,
                    message: "Booking added successfully."
                });

            } catch (error) {

                return Response.json({
                    success: false,
                    message: "Unable to add booking."
                }, { status: 500 });

            }
        }
        // Update an existing booking
        if (
            url.pathname.match(/^\/api\/admin\/bookings\/\d+$/) &&
            request.method === "PUT"
        ) {

            try {

                const bookingId = Number(url.pathname.split("/").pop());

                const data = await request.json();

                const { start_date, end_date, status } = data;

                const validStatuses = ["reserved", "enquiry", "unavailable"];

                const isValidDate = date => {
                    if (typeof date !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(date)) {
                        return false;
                    }

                    const parsed = new Date(date + "T00:00:00Z");

                    return !Number.isNaN(parsed.getTime()) &&
                        parsed.toISOString().slice(0, 10) === date;
                };

                if (
                    !isValidDate(start_date) ||
                    !isValidDate(end_date) ||
                    end_date < start_date ||
                    !validStatuses.includes(status)
                ) {
                    return Response.json({
                        success: false,
                        message: "Please provide valid dates and booking status."
                    }, { status: 400 });
                }

                const overlap = await env.DB
                    .prepare(`
                SELECT id FROM bookings
                WHERE id != ?
                AND start_date <= ?
                AND end_date >= ?
            `)
                    .bind(bookingId, end_date, start_date)
                    .first();

                if (overlap) {
                    return Response.json({
                        success: false,
                        message: "These dates overlap an existing booking."
                    }, { status: 409 });
                }

                const result = await env.DB
                    .prepare(`
                UPDATE bookings
                SET start_date = ?, end_date = ?, status = ?
                WHERE id = ?
            `)
                    .bind(start_date, end_date, status, bookingId)
                    .run();

                if (!result.meta.changes) {
                    return Response.json({
                        success: false,
                        message: "Booking not found."
                    }, { status: 404 });
                }

                return Response.json({
                    success: true,
                    message: "Booking updated successfully."
                });

            } catch (error) {

                return Response.json({
                    success: false,
                    message: "Unable to update booking."
                }, { status: 500 });

            }
        }

        // Delete an existing booking
        if (
            url.pathname.match(/^\/api\/admin\/bookings\/\d+$/) &&
            request.method === "DELETE"
        ) {

            try {

                const bookingId = Number(url.pathname.split("/").pop());

                const result = await env.DB
                    .prepare("DELETE FROM bookings WHERE id = ?")
                    .bind(bookingId)
                    .run();

                if (!result.meta.changes) {
                    return Response.json({
                        success: false,
                        message: "Booking not found."
                    }, { status: 404 });
                }

                return Response.json({
                    success: true,
                    message: "Booking deleted successfully."
                });

            } catch (error) {

                return Response.json({
                    success: false,
                    message: "Unable to delete booking."
                }, { status: 500 });

            }
        }
        // Test database connection
        if (url.pathname === "/api/test") {

            try {

                const result = await env.DB
                    .prepare("SELECT name FROM sqlite_master WHERE type = 'table'")
                    .all();

                return Response.json({
                    success: true,
                    message: "TRALORA database connected!",
                    tables: result.results
                });

            } catch (error) {

                return Response.json({
                    success: false,
                    error: error.message
                }, { status: 500 });

            }
        }

        // Serve the existing website
        return env.ASSETS.fetch(request);
    }
};