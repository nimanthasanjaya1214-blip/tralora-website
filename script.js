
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
    let bookingRanges = [];

    // GET CALENDAR LANGUAGE

    function getCalendarLanguage() {

        const language = document.documentElement.lang || "en";

        const locales = {
            en: "en-US",
            ko: "ko-KR",
            de: "de-DE"
        };

        return locales[language] || "en-US";
    }

    // GET TRANSLATED TEXT

    function getCalendarText(key) {

        const language = document.documentElement.lang || "en";

        return traloraTranslations[language]?.[key]
            || traloraTranslations.en[key]
            || "";
    }

    // LOAD BOOKINGS FROM DATABASE

    async function loadBookings() {

        calendarMessage.textContent =
            getCalendarText("calendar.loading");

        try {

            const response = await fetch("/api/bookings");

            if (!response.ok) {
                throw new Error("Could not load bookings.");
            }

            const data = await response.json();

            if (!data.success || !Array.isArray(data.bookings)) {
                throw new Error("Invalid booking data.");
            }

            bookingRanges = data.bookings;

            renderCalendar();

            calendarMessage.textContent = "";

        } catch (error) {

            calendarMessage.textContent =
                getCalendarText("calendar.loadError");

            console.error("Calendar error:", error);
        }
    }

    // RENDER CALENDAR

    function renderCalendar() {

        const year = currentDate.getFullYear();
        const month = currentDate.getMonth();

        monthYear.textContent = currentDate.toLocaleDateString(
            getCalendarLanguage(),
            {
                month: "long",
                year: "numeric"
            }
        );

        const firstDay = new Date(year, month, 1).getDay();
        const lastDate = new Date(year, month + 1, 0).getDate();

        calendarDays.innerHTML = "";

        // EMPTY DAYS BEFORE FIRST DAY

        for (let i = 0; i < firstDay; i++) {

            const emptyDay = document.createElement("div");

            calendarDays.appendChild(emptyDay);
        }

        // GET TODAY'S DATE

        const now = new Date();

        const todayKey =
            `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}`;

        const launchDateKey = "2027-05-17";

        // CREATE CALENDAR DAYS

        for (let day = 1; day <= lastDate; day++) {

            const dayElement = document.createElement("div");

            dayElement.textContent = day;

            const dateKey =
                `${year}-${String(month + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`;

            // FIND BOOKING FOR THIS DATE

            const booking = bookingRanges.find(range =>
                dateKey >= range.start_date &&
                dateKey <= range.end_date
            );

            // CHECK DATE STATUS

            if (dateKey < launchDateKey || dateKey < todayKey) {

                dayElement.classList.add("unavailable");

            } else if (booking && booking.status === "reserved") {

                dayElement.classList.add("reserved");

            } else if (booking && booking.status === "enquiry") {

                dayElement.classList.add("enquiry");

            } else if (booking && booking.status === "unavailable") {

                dayElement.classList.add("unavailable");

            } else {

                dayElement.classList.add("available");

                dayElement.style.cursor = "pointer";

            }

            // HANDLE DATE CLICK

            dayElement.addEventListener("click", function () {

                if (dayElement.classList.contains("reserved")) {

                    calendarMessage.textContent =
                        getCalendarText("calendar.reservedMessage");

                } else if (dayElement.classList.contains("enquiry")) {

                    calendarMessage.textContent =
                        getCalendarText("calendar.enquiryMessage");

                } else if (dayElement.classList.contains("unavailable")) {

                    calendarMessage.textContent =
                        getCalendarText("calendar.unavailableMessage");

                } else {

                    calendarMessage.textContent = "";

                    const travelDate =
                        document.getElementById("travelDate");

                    const contactForm =
                        document.getElementById("contactForm");

                    if (travelDate) {

                        travelDate.value = dateKey;

                        if (contactForm) {

                            contactForm.scrollIntoView({
                                behavior: "smooth"
                            });

                        }
                    }
                }

            });

            calendarDays.appendChild(dayElement);

        }
    }

    // REFRESH CALENDAR WHEN LANGUAGE CHANGES

    document.addEventListener("traloraLanguageChanged", function () {

        renderCalendar();

    });

    // PREVIOUS MONTH

    prevMonth.addEventListener("click", function () {

        currentDate.setMonth(currentDate.getMonth() - 1);

        renderCalendar();

    });

    // NEXT MONTH

    nextMonth.addEventListener("click", function () {

        currentDate.setMonth(currentDate.getMonth() + 1);

        renderCalendar();

    });

    // WAIT UNTIL TRANSLATIONS ARE INITIALIZED

    document.addEventListener(
        "traloraTranslationsReady",
        function () {
            loadBookings();

            // Refresh booking availability every 30 seconds
            setInterval(loadBookings, 30000);
        },
        { once: true }
    );

}

// TRALORA LANGUAGE SWITCHER

const traloraTranslations = {

    en: {
        "nav.home": "Home",
        "nav.experiences": "Experiences",
        "nav.philosophy": "Our Philosophy",
        "nav.booking": "How to Book",
        "nav.faq": "FAQs",
        "nav.destinations": "Destinations",
        "nav.about": "About",
        "nav.contact": "Contact",

        "hero.subtitle": "AUTHENTIC EXPERIENCES · SRI LANKA",
        "hero.title": "Discover the Unseen Sri Lanka",
        "hero.description": "Explore hidden places, experience local culture and discover the natural beauty of our island.",
        "hero.button": "Explore Experiences",

        // EXPERIENCES

        "exp.subtitle": "EXPERIENCE THE ISLAND",
        "exp.title": "Explore Our Experiences",
        "exp.description": "From peaceful village life to golden beaches, discover the authentic beauty of Sri Lanka.",

        "exp.village.title": "Village Life",
        "exp.village.description": "Experience authentic village traditions, local food and warm hospitality.",

        "exp.nature.title": "Nature & Wildlife",
        "exp.nature.description": "Explore tropical forests, beautiful waterfalls and amazing wildlife.",

        "exp.beach.title": "Beaches & Coastal Life",
        "exp.beach.description": "Discover golden sandy beaches, turquoise waters and relaxing coastal villages.",

        "exp.tea.title": "Tea Country",
        "exp.tea.description": "Discover green tea plantations, mountain views and local tea culture.",

        "exp.adventure.title": "Adventure",
        "exp.adventure.description": "Enjoy hiking, scenic journeys and exciting outdoor experiences.",

        "exp.discover": "Discover More →",

        // DESTINATIONS

        "dest.subtitle": "BEAUTIFUL PLACES",
        "dest.title": "Discover Sri Lanka",
        "dest.description": "Explore the island's remarkable destinations, from ancient kingdoms to misty mountains and beautiful tropical beaches.",

        "dest.sigiriya.description": "Discover ancient history and the famous Lion Rock.",
        "dest.ella.description": "Enjoy green mountains, tea plantations and scenic views.",
        "dest.galle.description": "Experience colonial heritage and charming coastal streets.",
        "dest.mirissa.description": "Relax on golden beaches and enjoy the beautiful ocean.",

        "dest.explore": "Explore Destination →",

        // TRALORA 3 O PHILOSOPHY

        "philosophy.title": "The TRALORA Difference",
        "philosophy.subtitle": "A more personal way to discover Sri Lanka.",

        "philosophy.host.title": "01. One Host",
        "philosophy.host.description": "Personal attention from your first enquiry until the end of your journey.",

        "philosophy.group.title": "02. One Private Group",
        "philosophy.group.description": "One private group at a time. No strangers, no crowded group tours.",

        "philosophy.journey.title": "03. One Personalised Journey",
        "philosophy.journey.description": "Every journey is thoughtfully planned around your interests and preferences.",

        // HOW TO BOOK

        "booking.title": "How to Plan Your TRALORA Journey",
        "booking.subtitle": "Four simple steps to your personalised Sri Lankan experience.",

        "booking.step1.title": "01. Send an Enquiry",
        "booking.step1.description": "Tell us your travel dates, group size and the experiences you are interested in.",

        "booking.step2.title": "02. Personal Discussion",
        "booking.step2.description": "We communicate directly to understand your interests and travel preferences.",

        "booking.step3.title": "03. Plan Your Journey",
        "booking.step3.description": "We prepare a personalised travel plan based on your interests and budget.",

        "booking.step4.title": "04. Confirm Your Booking",
        "booking.step4.description": "Review the arrangements, agree on the details and confirm your journey.",

        // FAQ
        "faq.title": "Frequently Asked Questions",
        "faq.subtitle": "Everything you need to know before your Sri Lankan journey.",

        "faq.q1": "Is TRALORA a private travel service?",
        "faq.a1": "Yes. TRALORA welcomes one private group at a time, offering a more personal travel experience.",

        "faq.q2": "How many people can join a journey?",
        "faq.a2": "We initially focus on small private groups. Please contact us to discuss your group size.",

        "faq.q3": "Can I customise my travel itinerary?",
        "faq.a3": "Yes. We plan journeys around your interests, travel style and preferences.",

        "faq.q4": "Do you provide airport pickup?",
        "faq.a4": "Airport pickup and transportation arrangements can be discussed when planning your journey.",

        "faq.q5": "Which languages can you communicate in?",
        "faq.a5": "We can communicate in English and Korean to help make your journey easier.",

        "faq.q6": "How do I confirm my booking?",
        "faq.a6": "Send us an enquiry first. We will discuss your plans, arrangements and availability before confirming your booking.",

        // ABOUT
        "about.subtitle": "OUR STORY",
        "about.title": "Discover Sri Lanka Beyond the Ordinary",
        "about.description1": "At TRALORA, we believe the beauty of Sri Lanka is found not only in famous destinations, but also in its peaceful villages, welcoming people, rich traditions and untouched natural places.",
        "about.description2": "Our goal is to help travellers experience the authentic side of Sri Lanka through personalised journeys, local connections and unforgettable adventures.",
        "about.button": "Discover Our Story",

        // CONTACT
        "contact.subtitle": "LET'S PLAN YOUR JOURNEY",
        "contact.title": "Start Your Sri Lankan Adventure",
        "contact.description": "Have a question or planning a visit to Sri Lanka? Get in touch with us. We'd love to hear from you.",
        "contact.heading": "Contact TRALORA",
        "contact.intro": "Your journey to discover the unseen Sri Lanka starts here. We are happy to help you plan an unforgettable experience.",
        "contact.email": "Email",
        "contact.whatsapp": "WhatsApp",
        "contact.whatsappButton": "Chat with us on WhatsApp",
        "contact.phone": "Phone:",
        "contact.phoneNote": "You can also call or send us a regular SMS.",
        "contact.location": "Our Location",
        "contact.locationDescription": "Discover authentic local experiences with us.",
        "contact.speciality": "Our Speciality",
        "contact.specialityDescription": "Private tours, village experiences, nature, wildlife and beautiful beaches.",

        "form.name": "Your Name",
        "form.namePlaceholder": "Enter your name",
        "form.email": "Email Address",
        "form.emailPlaceholder": "Enter your email",
        "form.country": "Your Country",
        "form.countryPlaceholder": "Select your country",
        "form.phone": "Phone / WhatsApp Number",
        "form.phonePlaceholder": "Include your country code (e.g. +82)",
        "form.travelDate": "Expected Arrival Date",
        "form.travellers": "Number of Travellers",
        "form.travellersPlaceholder": "Select number of travellers",
        "form.experience": "Preferred Experience",
        "form.experiencePlaceholder": "Choose an experience",
        "form.message": "Your Message",
        "form.messagePlaceholder": "Tell us about your travel plans",
        "form.submit": "Send Enquiry",

        // COUNTRY OPTIONS
        "country.southKorea": "South Korea",
        "country.uk": "United Kingdom",
        "country.us": "United States",
        "country.australia": "Australia",
        "country.germany": "Germany",
        "country.france": "France",
        "country.canada": "Canada",
        "country.netherlands": "Netherlands",
        "country.denmark": "Denmark",
        "country.switzerland": "Switzerland",
        "country.japan": "Japan",
        "country.china": "China",
        "country.newZealand": "New Zealand",
        "country.spain": "Spain",
        "country.russia": "Russia",
        "country.india": "India",
        "country.other": "Other",

        // TRAVELLER OPTIONS
        "travellers.one": "1 Person",
        "travellers.two": "2 People",
        "travellers.three": "3 People",
        "travellers.four": "4 People",
        "travellers.five": "5 People",
        "travellers.six": "6 People",
        "travellers.sevenPlus": "7 or More People",

        // EXPERIENCE OPTIONS
        "experience.village": "Village Life",
        "experience.nature": "Nature and Wildlife",
        "experience.beaches": "Beaches and Coastal Life",
        "experience.tea": "Tea Country",
        "experience.adventure": "Adventure",
        "experience.cultural": "Cultural Tours",
        "experience.private": "Custom Private Tour",

        // PERSONAL TRAVEL EXPERIENCE
        "personal.title": "Your Journey, Personally Taken Care Of",
        "personal.intro": "At TRALORA, you're not just another booking. You're our guest.",
        "personal.description1": "From your first enquiry to the end of your Sri Lankan journey, you communicate directly with your personal host.",
        "personal.description2": "Every journey is thoughtfully planned around your interests, preferences and travel style. We welcome one private group at a time, giving you personal attention and a more meaningful way to discover Sri Lanka.",
        "personal.highlight": "No crowded tours. No standardised experiences. Just genuine hospitality and a journey designed around you.",

        // FOOTER
        "footer.description": "Explore authentic experiences, beautiful destinations and the natural beauty of Sri Lanka.",
        "footer.explore": "Explore",
        "footer.contact": "Contact Us",
        "footer.ready": "Ready to discover Sri Lanka?",
        "footer.whatsapp": "Chat with us on WhatsApp",
        "footer.copyright": "© 2026 TRALORA. All rights reserved.",

        // AVAILABILITY CALENDAR
        "calendar.title": "Check Our Availability",
        "calendar.description": "Choose your preferred travel dates. Let's plan your personalised Sri Lankan journey.",
        "calendar.sun": "Sun",
        "calendar.mon": "Mon",
        "calendar.tue": "Tue",
        "calendar.wed": "Wed",
        "calendar.thu": "Thu",
        "calendar.fri": "Fri",
        "calendar.sat": "Sat",
        "calendar.available": "🟢 Available",
        "calendar.enquiry": "🔵 Enquiry Received",
        "calendar.reserved": "🟡 Reserved",
        "calendar.unavailable": "⚪ Unavailable",

        // CALENDAR MESSAGES
        "calendar.loading": "Loading availability...",
        "calendar.loadError": "Unable to load availability. Please try again later.",
        "calendar.reservedMessage": "Sorry, this date is already reserved.",
        "calendar.enquiryMessage": "An enquiry has already been received for this date. Please contact us for confirmation.",
        "calendar.unavailableMessage": "Sorry, this date is currently unavailable."
    },

    ko: {
        "nav.home": "홈",
        "nav.experiences": "체험",
        "nav.philosophy": "우리의 철학",
        "nav.booking": "예약 방법",
        "nav.faq": "자주 묻는 질문",
        "nav.destinations": "여행지",
        "nav.about": "소개",
        "nav.contact": "문의하기",
        "hero.subtitle": "진정한 현지 체험 · 스리랑카",
        "hero.title": "아직 알려지지 않은 스리랑카를 발견하세요",
        "hero.description": "숨겨진 명소를 탐험하고, 현지 문화를 체험하며, 우리 섬의 아름다운 자연을 만나보세요.",
        "hero.button": "체험 둘러보기",

        // EXPERIENCES

        "exp.subtitle": "스리랑카를 경험하세요",
        "exp.title": "다양한 체험을 만나보세요",
        "exp.description": "평화로운 마을 생활부터 황금빛 해변까지, 스리랑카의 진정한 아름다움을 발견하세요.",

        "exp.village.title": "마을 생활",
        "exp.village.description": "전통적인 마을 문화와 현지 음식, 따뜻한 환대를 경험해 보세요.",

        "exp.nature.title": "자연과 야생동물",
        "exp.nature.description": "열대 우림과 아름다운 폭포, 놀라운 야생동물을 만나보세요.",

        "exp.beach.title": "해변과 해안 생활",
        "exp.beach.description": "황금빛 모래사장과 에메랄드빛 바다, 평화로운 해안 마을을 발견하세요.",

        "exp.tea.title": "차의 고장",
        "exp.tea.description": "푸른 차 농장과 산악 풍경, 현지 차 문화를 경험해 보세요.",

        "exp.adventure.title": "모험",
        "exp.adventure.description": "하이킹과 아름다운 경관을 즐기는 여행, 다양한 야외 활동을 경험해 보세요.",

        "exp.discover": "자세히 보기 →",

        // DESTINATIONS

        "dest.subtitle": "아름다운 여행지",
        "dest.title": "스리랑카를 발견하세요",
        "dest.description": "고대 왕국부터 안개 낀 산과 아름다운 열대 해변까지, 스리랑카의 특별한 여행지를 탐험해 보세요.",

        "dest.sigiriya.description": "고대 역사와 유명한 사자 바위의 매력을 발견해 보세요.",
        "dest.ella.description": "푸른 산과 차 농장, 아름다운 풍경을 즐겨보세요.",
        "dest.galle.description": "식민지 시대의 유산과 매력적인 해안 거리의 분위기를 경험해 보세요.",
        "dest.mirissa.description": "황금빛 해변에서 휴식을 취하고 아름다운 바다를 즐겨보세요.",

        "dest.explore": "여행지 둘러보기 →",

        // TRALORA 3 O PHILOSOPHY

        "philosophy.title": "TRALORA만의 특별함",
        "philosophy.subtitle": "스리랑카를 더욱 특별하고 개인적인 방식으로 만나보세요.",

        "philosophy.host.title": "01. 한 명의 호스트",
        "philosophy.host.description": "첫 문의부터 여행이 끝나는 순간까지 세심하게 함께합니다.",

        "philosophy.group.title": "02. 한 팀만을 위한 프라이빗 여행",
        "philosophy.group.description": "한 번에 한 팀만 모십니다. 모르는 사람들과 함께하는 단체 여행은 없습니다.",

        "philosophy.journey.title": "03. 나만을 위한 맞춤 여행",
        "philosophy.journey.description": "모든 여행은 고객님의 관심사와 취향에 맞춰 세심하게 계획됩니다.",

        // HOW TO BOOK

        "booking.title": "TRALORA 여행 계획 방법",
        "booking.subtitle": "나만의 스리랑카 여행을 위한 간단한 네 단계입니다.",

        "booking.step1.title": "01. 여행 문의하기",
        "booking.step1.description": "여행 날짜와 인원수, 관심 있는 체험을 알려주세요.",

        "booking.step2.title": "02. 맞춤 상담",
        "booking.step2.description": "고객님의 관심사와 여행 취향을 이해하기 위해 직접 소통합니다.",

        "booking.step3.title": "03. 여행 계획 세우기",
        "booking.step3.description": "고객님의 관심사와 예산에 맞춰 맞춤형 여행 계획을 준비합니다.",

        "booking.step4.title": "04. 예약 확정하기",
        "booking.step4.description": "여행 일정을 검토하고 세부 사항을 협의한 후 여행을 확정합니다.",

        // FAQ
        "faq.title": "자주 묻는 질문",
        "faq.subtitle": "스리랑카 여행 전에 알아두면 좋은 정보입니다.",

        "faq.q1": "TRALORA는 프라이빗 여행 서비스인가요?",
        "faq.a1": "네. TRALORA는 한 번에 한 팀만 모시며, 더욱 개인적이고 특별한 여행 경험을 제공합니다.",

        "faq.q2": "한 번의 여행에 몇 명까지 참여할 수 있나요?",
        "faq.a2": "저희는 소규모 프라이빗 그룹을 중심으로 운영할 예정입니다. 인원수에 대해서는 문의해 주세요.",

        "faq.q3": "여행 일정을 원하는 대로 변경할 수 있나요?",
        "faq.a3": "네. 고객님의 관심사와 여행 스타일, 취향에 맞춰 여행 일정을 계획합니다.",

        "faq.q4": "공항 픽업 서비스를 제공하나요?",
        "faq.a4": "공항 픽업과 교통편은 여행을 계획할 때 상담하실 수 있습니다.",

        "faq.q5": "어떤 언어로 의사소통할 수 있나요?",
        "faq.a5": "더욱 편안한 여행을 위해 영어와 한국어로 소통할 수 있습니다.",

        "faq.q6": "예약은 어떻게 확정하나요?",
        "faq.a6": "먼저 여행 문의를 보내주세요. 예약을 확정하기 전에 여행 계획과 준비 사항, 예약 가능 여부를 함께 상담합니다.",

        // ABOUT
        "about.subtitle": "TRALORA 이야기",
        "about.title": "평범함을 넘어 스리랑카를 발견하세요",
        "about.description1": "TRALORA는 스리랑카의 아름다움이 유명한 관광지뿐만 아니라 평화로운 마을과 친절한 사람들, 풍부한 전통문화, 때 묻지 않은 자연 속에도 있다고 믿습니다.",
        "about.description2": "저희의 목표는 맞춤형 여행과 현지인과의 교류, 잊지 못할 모험을 통해 여행객들이 스리랑카의 진정한 모습을 경험하도록 돕는 것입니다.",
        "about.button": "TRALORA 이야기 보기",

        // CONTACT
        "contact.subtitle": "여행을 함께 계획해 보세요",
        "contact.title": "스리랑카 모험을 시작하세요",
        "contact.description": "궁금한 점이 있거나 스리랑카 여행을 계획하고 계신가요? 언제든지 연락해 주세요. 여러분의 이야기를 기다립니다.",
        "contact.heading": "TRALORA 연락처",
        "contact.intro": "숨겨진 스리랑카를 발견하는 여정이 여기서 시작됩니다. 잊지 못할 여행을 계획하실 수 있도록 도와드리겠습니다.",
        "contact.email": "이메일",
        "contact.whatsapp": "왓츠앱",
        "contact.whatsappButton": "왓츠앱으로 문의하기",
        "contact.phone": "전화:",
        "contact.phoneNote": "전화 또는 일반 문자 메시지(SMS)로도 연락하실 수 있습니다.",
        "contact.location": "위치",
        "contact.locationDescription": "현지의 진정한 경험을 저희와 함께 만나보세요.",
        "contact.speciality": "전문 서비스",
        "contact.specialityDescription": "프라이빗 투어, 시골 마을 체험, 자연, 야생동물 및 아름다운 해변.",

        "form.name": "이름",
        "form.namePlaceholder": "이름을 입력하세요",
        "form.email": "이메일 주소",
        "form.emailPlaceholder": "이메일을 입력하세요",
        "form.country": "국가",
        "form.countryPlaceholder": "국가를 선택하세요",
        "form.phone": "전화번호 / 왓츠앱 번호",
        "form.phonePlaceholder": "국가번호를 포함해 입력하세요 (예: +82)",
        "form.travelDate": "예상 도착 날짜",
        "form.travellers": "여행 인원",
        "form.travellersPlaceholder": "여행 인원을 선택하세요",
        "form.experience": "희망하는 여행 경험",
        "form.experiencePlaceholder": "여행 경험을 선택하세요",
        "form.message": "문의 내용",
        "form.messagePlaceholder": "여행 계획을 알려주세요",
        "form.submit": "문의 보내기",

        // COUNTRY OPTIONS
        "country.southKorea": "대한민국",
        "country.uk": "영국",
        "country.us": "미국",
        "country.australia": "호주",
        "country.germany": "독일",
        "country.france": "프랑스",
        "country.canada": "캐나다",
        "country.netherlands": "네덜란드",
        "country.denmark": "덴마크",
        "country.switzerland": "스위스",
        "country.japan": "일본",
        "country.china": "중국",
        "country.newZealand": "뉴질랜드",
        "country.spain": "스페인",
        "country.russia": "러시아",
        "country.india": "인도",
        "country.other": "기타",

        // TRAVELLER OPTIONS
        "travellers.one": "1명",
        "travellers.two": "2명",
        "travellers.three": "3명",
        "travellers.four": "4명",
        "travellers.five": "5명",
        "travellers.six": "6명",
        "travellers.sevenPlus": "7명 이상",

        // EXPERIENCE OPTIONS
        "experience.village": "시골 마을 체험",
        "experience.nature": "자연과 야생동물",
        "experience.beaches": "해변과 해안 생활",
        "experience.tea": "차밭과 차 재배 지역",
        "experience.adventure": "모험",
        "experience.cultural": "문화 투어",
        "experience.private": "맞춤형 프라이빗 투어",

        // PERSONAL TRAVEL EXPERIENCE
        "personal.title": "여행의 모든 순간을 세심하게 함께합니다",
        "personal.intro": "TRALORA에서 여러분은 단순한 예약 고객이 아닙니다. 소중한 저희의 손님입니다.",
        "personal.description1": "첫 문의부터 스리랑카 여행이 끝날 때까지, 여러분은 전담 호스트와 직접 소통하게 됩니다.",
        "personal.description2": "모든 여행은 여러분의 관심사와 취향, 여행 스타일에 맞춰 세심하게 계획됩니다. 저희는 한 번에 한 팀의 프라이빗 그룹만 모시며, 세심한 관심과 함께 스리랑카를 더욱 의미 있게 발견할 수 있는 여행을 제공합니다.",
        "personal.highlight": "복잡한 단체 관광도, 획일적인 여행도 없습니다. 진심 어린 환대와 오직 여러분을 위해 설계된 특별한 여정만 있습니다.",

        // FOOTER
        "footer.description": "스리랑카의 진정한 문화와 아름다운 여행지, 때 묻지 않은 자연을 경험해 보세요.",
        "footer.explore": "둘러보기",
        "footer.contact": "문의하기",
        "footer.ready": "스리랑카를 발견할 준비가 되셨나요?",
        "footer.whatsapp": "왓츠앱으로 문의하기",
        "footer.copyright": "© 2026 TRALORA. All rights reserved.",

        // AVAILABILITY CALENDAR
        "calendar.title": "예약 가능 여부 확인",
        "calendar.description": "원하시는 여행 날짜를 선택해 주세요. 나만의 특별한 스리랑카 여행을 함께 계획해 보세요.",
        "calendar.sun": "일",
        "calendar.mon": "월",
        "calendar.tue": "화",
        "calendar.wed": "수",
        "calendar.thu": "목",
        "calendar.fri": "금",
        "calendar.sat": "토",
        "calendar.available": "🟢 예약 가능",
        "calendar.enquiry": "🔵 문의 접수",
        "calendar.reserved": "🟡 예약 완료",
        "calendar.unavailable": "⚪ 예약 불가",

        // CALENDAR MESSAGES
        "calendar.loading": "예약 가능 여부를 불러오는 중...",
        "calendar.loadError": "예약 가능 여부를 불러올 수 없습니다. 잠시 후 다시 시도해 주세요.",
        "calendar.reservedMessage": "죄송합니다. 선택하신 날짜는 이미 예약되었습니다.",
        "calendar.enquiryMessage": "선택하신 날짜에 이미 문의가 접수되었습니다. 예약 가능 여부를 확인하려면 문의해 주세요.",
        "calendar.unavailableMessage": "죄송합니다. 선택하신 날짜는 현재 예약할 수 없습니다."
    },

    de: {
        "nav.home": "Startseite",
        "nav.experiences": "Erlebnisse",
        "nav.philosophy": "Unsere Philosophie",
        "nav.booking": "So buchen Sie",
        "nav.faq": "Häufige Fragen",
        "nav.destinations": "Reiseziele",
        "nav.about": "Über uns",
        "nav.contact": "Kontakt",
        "hero.subtitle": "AUTHENTISCHE ERLEBNISSE · SRI LANKA",
        "hero.title": "Entdecken Sie das verborgene Sri Lanka",
        "hero.description": "Entdecken Sie verborgene Orte, erleben Sie die lokale Kultur und genießen Sie die natürliche Schönheit unserer Insel.",
        "hero.button": "Erlebnisse entdecken",

        // EXPERIENCES

        "exp.subtitle": "ERLEBEN SIE DIE INSEL",
        "exp.title": "Entdecken Sie unsere Erlebnisse",
        "exp.description": "Vom ruhigen Dorfleben bis zu goldenen Stränden – entdecken Sie die authentische Schönheit Sri Lankas.",

        "exp.village.title": "Dorfleben",
        "exp.village.description": "Erleben Sie traditionelle Dorfbräuche, lokale Speisen und herzliche Gastfreundschaft.",

        "exp.nature.title": "Natur und Tierwelt",
        "exp.nature.description": "Entdecken Sie tropische Wälder, wunderschöne Wasserfälle und faszinierende Wildtiere.",

        "exp.beach.title": "Strände und Küstenleben",
        "exp.beach.description": "Entdecken Sie goldene Sandstrände, türkisfarbenes Wasser und entspannte Küstendörfer.",

        "exp.tea.title": "Teeregion",
        "exp.tea.description": "Entdecken Sie grüne Teeplantagen, beeindruckende Berglandschaften und die lokale Teekultur.",

        "exp.adventure.title": "Abenteuer",
        "exp.adventure.description": "Genießen Sie Wanderungen, landschaftlich reizvolle Reisen und spannende Outdoor-Erlebnisse.",

        "exp.discover": "Mehr entdecken →",

        // DESTINATIONS

        "dest.subtitle": "WUNDERSCHÖNE ORTE",
        "dest.title": "Entdecken Sie Sri Lanka",
        "dest.description": "Entdecken Sie die beeindruckenden Reiseziele der Insel – von alten Königreichen über neblige Berge bis hin zu wunderschönen tropischen Stränden.",

        "dest.sigiriya.description": "Entdecken Sie die alte Geschichte und den berühmten Löwenfelsen.",
        "dest.ella.description": "Genießen Sie grüne Berge, Teeplantagen und malerische Ausblicke.",
        "dest.galle.description": "Erleben Sie koloniales Erbe und charmante Küstenstraßen.",
        "dest.mirissa.description": "Entspannen Sie an goldenen Stränden und genießen Sie das wunderschöne Meer.",

        "dest.explore": "Reiseziel entdecken →",

        // TRALORA 3 O PHILOSOPHY

        "philosophy.title": "Der TRALORA-Unterschied",
        "philosophy.subtitle": "Entdecken Sie Sri Lanka auf eine persönlichere Art.",

        "philosophy.host.title": "01. Ein Gastgeber",
        "philosophy.host.description": "Persönliche Betreuung von Ihrer ersten Anfrage bis zum Ende Ihrer Reise.",

        "philosophy.group.title": "02. Eine private Gruppe",
        "philosophy.group.description": "Immer nur eine private Gruppe. Keine Fremden, keine überfüllten Gruppenreisen.",

        "philosophy.journey.title": "03. Eine individuell gestaltete Reise",
        "philosophy.journey.description": "Jede Reise wird sorgfältig nach Ihren Interessen und Wünschen geplant.",

        // HOW TO BOOK

        "booking.title": "So planen Sie Ihre TRALORA-Reise",
        "booking.subtitle": "Vier einfache Schritte zu Ihrem persönlichen Sri-Lanka-Erlebnis.",

        "booking.step1.title": "01. Eine Anfrage senden",
        "booking.step1.description": "Teilen Sie uns Ihre Reisedaten, die Gruppengröße und Ihre gewünschten Erlebnisse mit.",

        "booking.step2.title": "02. Persönliches Gespräch",
        "booking.step2.description": "Wir tauschen uns direkt mit Ihnen aus, um Ihre Interessen und Reisewünsche besser zu verstehen.",

        "booking.step3.title": "03. Ihre Reise planen",
        "booking.step3.description": "Wir erstellen einen individuellen Reiseplan, der auf Ihren Interessen und Ihrem Budget basiert.",

        "booking.step4.title": "04. Ihre Buchung bestätigen",
        "booking.step4.description": "Prüfen Sie die Reiseplanung, stimmen Sie die Einzelheiten ab und bestätigen Sie Ihre Reise.",
        // FAQ
        "faq.title": "Häufig gestellte Fragen",
        "faq.subtitle": "Alles, was Sie vor Ihrer Sri-Lanka-Reise wissen sollten.",

        "faq.q1": "Ist TRALORA ein privater Reiseservice?",
        "faq.a1": "Ja. TRALORA betreut jeweils nur eine private Gruppe und bietet dadurch ein persönlicheres Reiseerlebnis.",

        "faq.q2": "Wie viele Personen können an einer Reise teilnehmen?",
        "faq.a2": "Wir konzentrieren uns zunächst auf kleine private Gruppen. Bitte kontaktieren Sie uns, um Ihre Gruppengröße zu besprechen.",

        "faq.q3": "Kann ich meine Reiseroute individuell gestalten?",
        "faq.a3": "Ja. Wir planen Ihre Reise nach Ihren Interessen, Ihrem Reisestil und Ihren persönlichen Wünschen.",

        "faq.q4": "Bieten Sie eine Abholung vom Flughafen an?",
        "faq.a4": "Die Abholung vom Flughafen und die Transportmöglichkeiten können bei der Reiseplanung besprochen werden.",

        "faq.q5": "In welchen Sprachen können Sie kommunizieren?",
        "faq.a5": "Wir können auf Englisch und Koreanisch kommunizieren, damit Ihre Reise angenehmer wird.",

        "faq.q6": "Wie bestätige ich meine Buchung?",
        "faq.a6": "Senden Sie uns zunächst eine Anfrage. Wir besprechen Ihre Reisepläne, die Organisation und die Verfügbarkeit, bevor wir Ihre Buchung bestätigen.",

        // ABOUT
        "about.subtitle": "UNSERE GESCHICHTE",
        "about.title": "Entdecken Sie Sri Lanka jenseits des Gewöhnlichen",
        "about.description1": "Bei TRALORA glauben wir, dass die Schönheit Sri Lankas nicht nur an berühmten Reisezielen zu finden ist, sondern auch in friedlichen Dörfern, bei herzlichen Menschen, in reichen Traditionen und in unberührten Naturlandschaften.",
        "about.description2": "Unser Ziel ist es, Reisenden durch individuelle Reisen, Begegnungen mit Einheimischen und unvergessliche Abenteuer die authentische Seite Sri Lankas näherzubringen.",
        "about.button": "Unsere Geschichte entdecken",

        // CONTACT
        "contact.subtitle": "PLANEN WIR IHRE REISE",
        "contact.title": "Beginnen Sie Ihr Sri-Lanka-Abenteuer",
        "contact.description": "Haben Sie Fragen oder planen Sie eine Reise nach Sri Lanka? Kontaktieren Sie uns. Wir freuen uns auf Ihre Nachricht.",
        "contact.heading": "Kontakt zu TRALORA",
        "contact.intro": "Ihre Reise zur Entdeckung des unbekannten Sri Lanka beginnt hier. Wir helfen Ihnen gerne dabei, ein unvergessliches Erlebnis zu planen.",
        "contact.email": "E-Mail",
        "contact.whatsapp": "WhatsApp",
        "contact.whatsappButton": "Schreiben Sie uns auf WhatsApp",
        "contact.phone": "Telefon:",
        "contact.phoneNote": "Sie können uns auch anrufen oder eine normale SMS senden.",
        "contact.location": "Unser Standort",
        "contact.locationDescription": "Entdecken Sie mit uns authentische lokale Erlebnisse.",
        "contact.speciality": "Unsere Spezialität",
        "contact.specialityDescription": "Private Touren, Dorferlebnisse, Natur, Tierwelt und wunderschöne Strände.",

        "form.name": "Ihr Name",
        "form.namePlaceholder": "Geben Sie Ihren Namen ein",
        "form.email": "E-Mail-Adresse",
        "form.emailPlaceholder": "Geben Sie Ihre E-Mail-Adresse ein",
        "form.country": "Ihr Land",
        "form.countryPlaceholder": "Wählen Sie Ihr Land",
        "form.phone": "Telefon- / WhatsApp-Nummer",
        "form.phonePlaceholder": "Geben Sie Ihre Ländervorwahl ein (z. B. +49)",
        "form.travelDate": "Voraussichtliches Anreisedatum",
        "form.travellers": "Anzahl der Reisenden",
        "form.travellersPlaceholder": "Wählen Sie die Anzahl der Reisenden",
        "form.experience": "Gewünschtes Erlebnis",
        "form.experiencePlaceholder": "Wählen Sie ein Erlebnis",
        "form.message": "Ihre Nachricht",
        "form.messagePlaceholder": "Erzählen Sie uns von Ihren Reiseplänen",
        "form.submit": "Anfrage senden",

        // COUNTRY OPTIONS
        "country.southKorea": "Südkorea",
        "country.uk": "Vereinigtes Königreich",
        "country.us": "Vereinigte Staaten",
        "country.australia": "Australien",
        "country.germany": "Deutschland",
        "country.france": "Frankreich",
        "country.canada": "Kanada",
        "country.netherlands": "Niederlande",
        "country.denmark": "Dänemark",
        "country.switzerland": "Schweiz",
        "country.japan": "Japan",
        "country.china": "China",
        "country.newZealand": "Neuseeland",
        "country.spain": "Spanien",
        "country.russia": "Russland",
        "country.india": "Indien",
        "country.other": "Andere",

        // TRAVELLER OPTIONS
        "travellers.one": "1 Person",
        "travellers.two": "2 Personen",
        "travellers.three": "3 Personen",
        "travellers.four": "4 Personen",
        "travellers.five": "5 Personen",
        "travellers.six": "6 Personen",
        "travellers.sevenPlus": "7 oder mehr Personen",

        // EXPERIENCE OPTIONS
        "experience.village": "Dorfleben",
        "experience.nature": "Natur und Tierwelt",
        "experience.beaches": "Strände und Küstenleben",
        "experience.tea": "Teeregion",
        "experience.adventure": "Abenteuer",
        "experience.cultural": "Kulturreisen",
        "experience.private": "Individuelle Privatreise",

        // PERSONAL TRAVEL EXPERIENCE
        "personal.title": "Ihre Reise – persönlich für Sie gestaltet",
        "personal.intro": "Bei TRALORA sind Sie nicht einfach nur eine Buchung. Sie sind unser Gast.",
        "personal.description1": "Von Ihrer ersten Anfrage bis zum Ende Ihrer Sri-Lanka-Reise kommunizieren Sie direkt mit Ihrem persönlichen Gastgeber.",
        "personal.description2": "Jede Reise wird sorgfältig auf Ihre Interessen, Wünsche und Ihren Reisestil abgestimmt. Wir begrüßen immer nur eine private Gruppe gleichzeitig und bieten Ihnen persönliche Betreuung sowie eine besondere Möglichkeit, Sri Lanka zu entdecken.",
        "personal.highlight": "Keine überfüllten Gruppentouren. Keine standardisierten Erlebnisse. Nur echte Gastfreundschaft und eine Reise, die ganz auf Sie zugeschnitten ist.",

        // FOOTER
        "footer.description": "Entdecken Sie authentische Erlebnisse, wunderschöne Reiseziele und die natürliche Schönheit Sri Lankas.",
        "footer.explore": "Entdecken",
        "footer.contact": "Kontakt",
        "footer.ready": "Bereit, Sri Lanka zu entdecken?",
        "footer.whatsapp": "Schreiben Sie uns auf WhatsApp",
        "footer.copyright": "© 2026 TRALORA. Alle Rechte vorbehalten.",

        // AVAILABILITY CALENDAR
        "calendar.title": "Verfügbarkeit prüfen",
        "calendar.description": "Wählen Sie Ihre bevorzugten Reisedaten. Lassen Sie uns gemeinsam Ihre persönliche Sri-Lanka-Reise planen.",
        "calendar.sun": "So",
        "calendar.mon": "Mo",
        "calendar.tue": "Di",
        "calendar.wed": "Mi",
        "calendar.thu": "Do",
        "calendar.fri": "Fr",
        "calendar.sat": "Sa",
        "calendar.available": "🟢 Verfügbar",
        "calendar.enquiry": "🔵 Anfrage erhalten",
        "calendar.reserved": "🟡 Reserviert",
        "calendar.unavailable": "⚪ Nicht verfügbar",

        // CALENDAR MESSAGES
        "calendar.loading": "Verfügbarkeit wird geladen...",
        "calendar.loadError": "Die Verfügbarkeit konnte nicht geladen werden. Bitte versuchen Sie es später erneut.",
        "calendar.reservedMessage": "Leider ist dieses Datum bereits reserviert.",
        "calendar.enquiryMessage": "Für dieses Datum liegt bereits eine Anfrage vor. Bitte kontaktieren Sie uns zur Bestätigung.",
        "calendar.unavailableMessage": "Leider ist dieses Datum derzeit nicht verfügbar."
    }

};

document.dispatchEvent(new Event("traloraTranslationsReady"));

function changeTraloraLanguage(language) {
    const translations = traloraTranslations[language];

    if (!translations) return;

    // Translate normal text
    document.querySelectorAll("[data-i18n]").forEach(element => {

        const key = element.getAttribute("data-i18n");

        if (translations[key] !== undefined) {

            if (key === "hero.title" && language === "en") {
                element.innerHTML = "Discover the<br>Unseen Sri Lanka";
            } else {
                element.textContent = translations[key];
            }

        }

    });

    // Translate input placeholders
    document.querySelectorAll("[data-i18n-placeholder]").forEach(element => {

        const key = element.getAttribute("data-i18n-placeholder");

        if (translations[key] !== undefined) {
            element.setAttribute("placeholder", translations[key]);
        }

    });

    document.documentElement.lang = language;
    document.dispatchEvent(new Event("traloraLanguageChanged"));
}


const languageSelector = document.getElementById("languageSelector");

// Load previously selected language
const savedLanguage = localStorage.getItem("traloraLanguage") || "en";

if (languageSelector) {

    languageSelector.value = savedLanguage;

    changeTraloraLanguage(savedLanguage);

    languageSelector.addEventListener("change", function () {

        const selectedLanguage = this.value;

        changeTraloraLanguage(selectedLanguage);

        localStorage.setItem("traloraLanguage", selectedLanguage);

    });

}