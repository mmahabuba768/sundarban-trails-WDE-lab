 // Sundarban Trails - Interactive Features & Client-Side Validation
document.addEventListener("DOMContentLoaded", () => {
  setupMobileNav();
  setupHeroSlider();
  setupScrollToTop();
  setupDestinationFilters();
  setupBookingCalculatorAndForm();
  setupFaqAccordion();
  setupContactForm();
});

function setupMobileNav() {
  const toggleBtn = document.getElementById("navToggle");
  const navLinks = document.getElementById("navLinks");
  if (!toggleBtn || !navLinks) return;

  toggleBtn.addEventListener("click", () => {
    const isOpen = navLinks.classList.toggle("open");
    toggleBtn.setAttribute("aria-expanded", String(isOpen));
  });
}

function setupHeroSlider() {
  const slides = document.querySelectorAll(".hero-slider .slide");
  const prevBtn = document.getElementById("prevSlideBtn");
  const nextBtn = document.getElementById("nextSlideBtn");
  if (!slides.length || !prevBtn || !nextBtn) return;

  let activeIndex = 0;

  const renderSlide = (index) => {
    slides.forEach((slide, idx) => {
      slide.classList.toggle("active", idx === index);
    });
  };

  prevBtn.addEventListener("click", () => {
    activeIndex = (activeIndex - 1 + slides.length) % slides.length;
    renderSlide(activeIndex);
  });

  nextBtn.addEventListener("click", () => {
    activeIndex = (activeIndex + 1) % slides.length;
    renderSlide(activeIndex);
  });
}

function setupScrollToTop() {
  const scrollBtn = document.getElementById("scrollTopBtn");
  if (!scrollBtn) return;

  const toggleVisibility = () => {
    scrollBtn.classList.toggle("visible", window.scrollY > 240);
  };

  window.addEventListener("scroll", toggleVisibility, { passive: true });
  toggleVisibility();

  scrollBtn.addEventListener("click", () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  });
}

function setupDestinationFilters() {
  const regionSelect = document.getElementById("regionFilter");
  const priceRange = document.getElementById("priceRangeFilter");
  const priceLabel = document.getElementById("priceRangeValue");
  const statusText = document.getElementById("filterCountText");
  const cards = document.querySelectorAll(".destination-card");

  if (!regionSelect || !priceRange || !cards.length) return;

  const updateCards = () => {
    const selectedRegion = regionSelect.value;
    const maxPrice = Number(priceRange.value);

    if (priceLabel) {
      priceLabel.textContent = `BDT ${maxPrice.toLocaleString()}`;
    }

    let visibleCount = 0;
    cards.forEach((card) => {
      const cardRegion = card.dataset.region;
      const cardPrice = Number(card.dataset.price);

      const matchesRegion = selectedRegion === "all" || cardRegion === selectedRegion;
      const matchesPrice = cardPrice <= maxPrice;
      const isMatch = matchesRegion && matchesPrice;

      card.style.display = isMatch ? "flex" : "none";
      if (isMatch) visibleCount += 1;
    });

    if (statusText) {
      statusText.textContent = `Showing ${visibleCount} of ${cards.length} destinations`;
    }
  };

  regionSelect.addEventListener("change", updateCards);
  priceRange.addEventListener("input", updateCards);
  updateCards();
}

function setupBookingCalculatorAndForm() {
  const form = document.getElementById("bookingForm");
  const travelersInput = document.getElementById("travelerCount");
  const destinationSelect = document.getElementById("bookingDestination");
  const addonBoxes = document.querySelectorAll(".addon-checkbox");
  const travelDateInput = document.getElementById("travelDate");
  const resetBtn = document.getElementById("resetBookingForm");

  const estPackageName = document.getElementById("estPackageName");
  const estTravelers = document.getElementById("estTravelers");
  const estSubtotal = document.getElementById("estSubtotal");
  const estDiscount = document.getElementById("estDiscount");
  const estFinalAmount = document.getElementById("estFinalAmount");
  const statusMessage = document.getElementById("bookingStatusMessage");

  if (!form || !travelersInput || !destinationSelect) return;

  const computeEstimate = () => {
    const rawCount = Number(travelersInput.value);
    const travelers = Number.isFinite(rawCount) && rawCount >= 1 ? Math.floor(rawCount) : 1;
    const baseRate = Number(destinationSelect.value) || 0;

    let addonsPerPerson = 0;
    addonBoxes.forEach((box) => {
      if (box.checked) {
        addonsPerPerson += Number(box.value) || 0;
      }
    });

    const totalCost = travelers * (baseRate + addonsPerPerson);
    const discountAmount = travelers >= 5 ? Math.round(totalCost * 0.1) : 0;
    const finalAmount = totalCost - discountAmount;

    const selectedOption = destinationSelect.options[destinationSelect.selectedIndex];
    if (estPackageName && selectedOption) {
      estPackageName.textContent = selectedOption.dataset.label || selectedOption.text;
    }
    if (estTravelers) estTravelers.textContent = String(travelers);
    if (estSubtotal) estSubtotal.textContent = totalCost.toLocaleString();
    if (estDiscount) estDiscount.textContent = discountAmount.toLocaleString();
    if (estFinalAmount) estFinalAmount.textContent = finalAmount.toLocaleString();
  };

  travelersInput.addEventListener("input", computeEstimate);
  destinationSelect.addEventListener("change", computeEstimate);
  addonBoxes.forEach((box) => box.addEventListener("change", computeEstimate));
  computeEstimate();

  form.addEventListener("submit", (event) => {
    event.preventDefault();

    const nameInput = document.getElementById("bookingName");
    const emailInput = document.getElementById("bookingEmail");
    const phoneInput = document.getElementById("bookingPhone");

    const nameError = document.getElementById("bookingNameError");
    const emailError = document.getElementById("bookingEmailError");
    const phoneError = document.getElementById("bookingPhoneError");
    const dateError = document.getElementById("travelDateError");
    const travelersError = document.getElementById("travelerCountError");

    [nameError, emailError, phoneError, dateError, travelersError].forEach((el) => {
      if (el) el.textContent = "";
    });
    if (statusMessage) {
      statusMessage.textContent = "";
      statusMessage.className = "status-box";
    }

    let isValid = true;
    const nameVal = nameInput ? nameInput.value.trim() : "";
    const emailVal = emailInput ? emailInput.value.trim() : "";
    const phoneVal = phoneInput ? phoneInput.value.trim() : "";
    const dateVal = travelDateInput ? travelDateInput.value : "";
    const countVal = Number(travelersInput.value);

    if (!nameVal) {
      if (nameError) nameError.textContent = "Please enter your full name.";
      isValid = false;
    }

    if (!emailVal || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailVal)) {
      if (emailError) emailError.textContent = "Please enter a valid email address.";
      isValid = false;
    }

    if (!phoneVal || phoneVal.replace(/\D/g, "").length < 8) {
      if (phoneError) phoneError.textContent = "Please enter a valid phone number.";
      isValid = false;
    }

    const now = new Date();
    const todayIso = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}`;

    if (!dateVal) {
      if (dateError) dateError.textContent = "Please choose a travel date.";
      isValid = false;
    } else if (dateVal < todayIso) {
      if (dateError) dateError.textContent = "Travel date cannot be in the past. Please select today or a future date.";
      isValid = false;
    }

    if (!Number.isFinite(countVal) || countVal < 1) {
      if (travelersError) travelersError.textContent = "Number of travelers must be at least 1.";
      isValid = false;
    }

    if (!isValid) {
      if (statusMessage) {
        statusMessage.textContent = "Please fix the highlighted fields before submitting.";
        statusMessage.classList.add("error");
      }
      return;
    }

    computeEstimate();
    if (statusMessage) {
      statusMessage.textContent = `Booking request prepared for ${nameVal} (${countVal} traveler(s), Final: BDT ${estFinalAmount ? estFinalAmount.textContent : ""}).`;
      statusMessage.classList.add("success");
    }
  });

  if (resetBtn) {
    resetBtn.addEventListener("click", () => {
      setTimeout(() => {
        ["bookingNameError", "bookingEmailError", "bookingPhoneError", "travelDateError", "travelerCountError"].forEach((id) => {
          const el = document.getElementById(id);
          if (el) el.textContent = "";
        });
        if (statusMessage) {
          statusMessage.textContent = "";
          statusMessage.className = "status-box";
        }
        computeEstimate();
      }, 0);
    });
  }
}

function setupFaqAccordion() {
  const triggers = document.querySelectorAll(".accordion-trigger");
  if (!triggers.length) return;

  triggers.forEach((btn) => {
    btn.addEventListener("click", () => {
      const panel = btn.nextElementSibling;
      const icon = btn.querySelector(".accordion-icon");
      const currentlyExpanded = btn.getAttribute("aria-expanded") === "true";

      btn.setAttribute("aria-expanded", String(!currentlyExpanded));
      if (panel) panel.hidden = currentlyExpanded;
      if (icon) icon.textContent = currentlyExpanded ? "+" : "-";
    });
  });
}

function setupContactForm() {
  const form = document.getElementById("contactForm");
  if (!form) return;

  form.addEventListener("submit", (event) => {
    event.preventDefault();

    const nameVal = document.getElementById("contactName").value.trim();
    const emailVal = document.getElementById("contactEmail").value.trim();
    const subjectVal = document.getElementById("contactSubject").value.trim();
    const messageVal = document.getElementById("contactMessage").value.trim();

    const nameErr = document.getElementById("contactNameError");
    const emailErr = document.getElementById("contactEmailError");
    const subjectErr = document.getElementById("contactSubjectError");
    const messageErr = document.getElementById("contactMessageError");
    const statusEl = document.getElementById("contactStatusMessage");

    [nameErr, emailErr, subjectErr, messageErr].forEach((el) => {
      if (el) el.textContent = "";
    });
    if (statusEl) {
      statusEl.textContent = "";
      statusEl.className = "status-box";
    }

    let ok = true;
    if (!nameVal) {
      nameErr.textContent = "Please enter your name.";
      ok = false;
    }
    if (!emailVal || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailVal)) {
      emailErr.textContent = "Please enter a valid email address.";
      ok = false;
    }
    if (!subjectVal) {
      subjectErr.textContent = "Please enter a subject.";
      ok = false;
    }
    if (!messageVal) {
      messageErr.textContent = "Please enter your message.";
      ok = false;
    }

    if (!ok) {
      statusEl.textContent = "Please complete all required fields.";
      statusEl.classList.add("error");
      return;
    }

    statusEl.textContent = `Thank you, ${nameVal}. Your message has been recorded.`;
    statusEl.classList.add("success");
    form.reset();
  });
}
