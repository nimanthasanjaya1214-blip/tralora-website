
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
