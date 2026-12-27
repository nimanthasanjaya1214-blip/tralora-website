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