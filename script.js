
document.addEventListener("DOMContentLoaded", function () {
    // Initialize EmailJS

    emailjs.init({
        publicKey: "i7rpvAWoR20T8x--U"
    });

    // CONTACT FORM - SEND REAL EMAIL

    const contactForm = document.getElementById("contactForm");

    if (contactForm) {

        contactForm.addEventListener("submit", function (event) {

            event.preventDefault();

            const status = document.getElementById("formStatus");

            const templateParams = {
                name: document.getElementById("name").value,
                email: document.getElementById("email").value,
                country: document.getElementById("country").value,
                phone: document.getElementById("phone").value,
                travelDate: document.getElementById("travelDate").value,
                travellers: document.getElementById("travellers").value,
                experience: document.getElementById("experience").value,
                message: document.getElementById("message").value
            };

            status.textContent = "Sending your enquiry...";

            emailjs.send(
                "service_ex1ynqj",
                "template_e7ht4r9",
                templateParams
            )
                .then(function () {

                    status.textContent =
                        "Thank you, " + templateParams.name +
                        "! Your enquiry has been sent successfully. We will contact you soon.";

                    contactForm.reset();

                })
                .catch(function (error) {

                    console.error("EmailJS error:", error);

                    status.textContent =
                        "Sorry, we couldn't send your enquiry. Please try again.";

                });

        });
    }

    // MOBILE HAMBURGER MENU

    const menuToggle = document.getElementById("menuToggle");
    const navLinks = document.getElementById("navLinks");

    if (menuToggle && navLinks) {

        const navItems = navLinks.querySelectorAll("a");

        // Open and close hamburger menu
        menuToggle.addEventListener("click", function () {
            navLinks.classList.toggle("active");
            menuToggle.classList.toggle("active");
        });

        // Highlight only while clicking or tapping
        navItems.forEach(function (item) {

            item.addEventListener("click", function () {

                navItems.forEach(function (link) {
                    link.classList.remove("active-link");
                });

                item.classList.add("active-link");

                navLinks.classList.remove("active");
                menuToggle.classList.remove("active");

                setTimeout(function () {
                    item.classList.remove("active-link");
                }, 500);

            });

        });


        // Highlight the section currently being viewed
        const sections = document.querySelectorAll(
            "#home, #experiences, #philosophy, #booking, #faq, #destinations, #about, #contact"
        );

        const observer = new IntersectionObserver(function (entries) {

            entries.forEach(function (entry) {

                if (entry.isIntersecting) {

                    navItems.forEach(function (link) {
                        link.classList.remove("active-link");
                    });

                    const activeLink = navLinks.querySelector(
                        'a[href="#' + entry.target.id + '"]'
                    );

                    if (activeLink) {
                        activeLink.classList.add("active-link");
                    }
                }

            });

        }, {
            rootMargin: "-25% 0px -65% 0px"
        });

        sections.forEach(function (section) {
            observer.observe(section);
        });
    }


});

/* FAQ ACCORDION */

const faqItems = document.querySelectorAll(".faq-item");

faqItems.forEach(function (item) {

    const question = item.querySelector(".faq-question");
    const icon = question.querySelector("span");

    question.addEventListener("click", function () {

        item.classList.toggle("active");

        if (item.classList.contains("active")) {
            icon.textContent = "−";
        } else {
            icon.textContent = "+";
        }

    });

});

/* BACK TO TOP BUTTON */

const backToTop = document.getElementById("backToTop");

if (backToTop) {

    window.addEventListener("scroll", function () {

        if (window.scrollY > 300) {
            backToTop.style.display = "block";
        } else {
            backToTop.style.display = "none";
        }

    });

    backToTop.addEventListener("click", function () {
        window.scrollTo({
            top: 0,
            behavior: "smooth"
        });
    });

}
/* TRALORA AVAILABILITY CALENDAR */

const calendarDays = document.getElementById("calendarDays");
const monthYear = document.getElementById("monthYear");
const calendarMessage = document.getElementById("calendarMessage");
const prevMonth = document.getElementById("prevMonth");
const nextMonth = document.getElementById("nextMonth");

if (calendarDays && monthYear && prevMonth && nextMonth) {

    let currentDate = new Date(2027, 4, 17);

    function renderCalendar() {

        const year = currentDate.getFullYear();
        const month = currentDate.getMonth();

        monthYear.textContent = currentDate.toLocaleDateString(
            "en-US",
            { month: "long", year: "numeric" }
        );

        const firstDay = new Date(year, month, 1).getDay();
        const lastDate = new Date(year, month + 1, 0).getDate();

        calendarDays.innerHTML = "";

        for (let i = 0; i < firstDay; i++) {
            const emptyDay = document.createElement("div");
            calendarDays.appendChild(emptyDay);
        }

        // Add genuinely reserved dates here (YYYY-MM-DD)
const reservedRanges = [
    {
        start: "2027-05-20",
        end: "2027-05-26"
    },
    {
        start: "2027-06-02",
        end: "2027-06-09"
    }
];
const unavailableRanges = [
    {
        start: "2027-06-10",
        end: "2027-06-15"
    },
];
const enquiryRanges = [
    {
        start: "2027-05-29",
        end: "2027-05-31"
    }
];
for (let day = 1; day <= lastDate; day++) {

    const dayElement = document.createElement("div");
    dayElement.textContent = day;

    const dateKey =
        `${year}-${String(month + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`;

    const selectedDate = new Date(year, month, day);
    const launchDate = new Date(2027, 4, 17);
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    if (selectedDate < launchDate || selectedDate < today) {
    dayElement.classList.add("unavailable");
}
else if (reservedRanges.some(range =>
    dateKey >= range.start && dateKey <= range.end
)) {
    dayElement.classList.add("reserved");
}
else if (enquiryRanges.some(range =>
    dateKey >= range.start && dateKey <= range.end
)) {
    dayElement.classList.add("enquiry");
}
else if (unavailableRanges.some(range =>
    dateKey >= range.start && dateKey <= range.end
)) {
    dayElement.classList.add("unavailable");
}
else {
    dayElement.classList.add("available");

    dayElement.style.cursor = "pointer";

    dayElement.addEventListener("click", function () {

        const travelDate = document.getElementById("travelDate");

        if (travelDate) {
            travelDate.value = dateKey;

            document.getElementById("contactForm").scrollIntoView({
                behavior: "smooth"
            });
        }

    });
}
dayElement.addEventListener("click", function () {

    if (dayElement.classList.contains("reserved")) {
        calendarMessage.textContent =
            "Sorry, this date is already reserved.";
    }

    else if (dayElement.classList.contains("enquiry")) {
        calendarMessage.textContent =
            "An enquiry has already been received for this date. Please contact us for confirmation.";
    }

    else if (dayElement.classList.contains("unavailable")) {
        calendarMessage.textContent =
            "Sorry, this date is currently unavailable.";
    }

});
    calendarDays.appendChild(dayElement);
}
    }

    prevMonth.addEventListener("click", function () {
        currentDate.setMonth(currentDate.getMonth() - 1);
        renderCalendar();
    });

    nextMonth.addEventListener("click", function () {
        currentDate.setMonth(currentDate.getMonth() + 1);
        renderCalendar();
    });

    renderCalendar();
}