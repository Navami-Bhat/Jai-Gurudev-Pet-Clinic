const API_BASE = "/api";
const ADMIN_TOKEN_KEY = "jaiGurudevAdminToken";

document.addEventListener("DOMContentLoaded", () => {
  initializeNavigation();
  initializeReviewStars();
  initializeReviewForm();
  initializeAppointmentForm();
  initializeAdminPanel();

  if (document.getElementById("reviewsList")) {
    loadReviews();
  }

  if (window.lucide) {
    window.lucide.createIcons();
  }
});

function initializeNavigation() {
  const toggleButton = document.querySelector(".nav-toggle");
  const navPanel = document.querySelector(".nav-panel");

  if (!toggleButton || !navPanel) {
    return;
  }

  toggleButton.addEventListener("click", () => {
    navPanel.classList.toggle("open");
    navPanel.classList.toggle("hidden");
  });
}

function initializeReviewStars() {
  const starsContainer = document.getElementById("ratingStars");
  const ratingInput = document.getElementById("ratingValue");

  if (!starsContainer || !ratingInput) {
    return;
  }

  const setRating = (rating) => {
    ratingInput.value = String(rating);
    [...starsContainer.children].forEach((button, index) => {
      button.classList.toggle("is-active", index < rating);
    });
  };

  for (let star = 1; star <= 5; star += 1) {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "star-button";
    button.setAttribute("aria-label", `Rate ${star} star${star > 1 ? "s" : ""}`);
    button.innerHTML = '<i data-lucide="star" class="h-4 w-4"></i>';
    button.addEventListener("click", () => {
      setRating(star);
      if (window.lucide) {
        window.lucide.createIcons();
      }
    });
    starsContainer.appendChild(button);
  }

  setRating(Number(ratingInput.value) || 5);
}

function initializeReviewForm() {
  const reviewForm = document.getElementById("reviewForm");
  const messageElement = document.getElementById("reviewMessage");

  if (!reviewForm || !messageElement) {
    return;
  }

  reviewForm.addEventListener("submit", async (event) => {
    event.preventDefault();
    const formData = new FormData(reviewForm);
    const payload = {
      name: formData.get("name")?.toString().trim(),
      rating: Number(formData.get("rating")),
      comment: formData.get("comment")?.toString().trim()
    };

    if (!payload.name || !payload.comment || payload.rating < 1 || payload.rating > 5) {
      setMessage(messageElement, "Please complete your name, rating, and review comment.", false);
      return;
    }

    try {
      const response = await fetch(`${API_BASE}/reviews`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify(payload)
      });
      const result = await parseJsonResponse(response);

      if (!response.ok) {
        throw new Error(result.message || "Unable to submit review.");
      }

      if (!result.success) {
        throw new Error(result.message || "Unable to submit review.");
      }

      reviewForm.reset();
      document.getElementById("ratingValue").value = "5";
      initializeStarReset();
      setMessage(messageElement, "Thank you. Your review was submitted successfully.", true);
      loadReviews();
    } catch (error) {
      setMessage(messageElement, error.message, false);
    }
  });
}

function initializeStarReset() {
  const starsContainer = document.getElementById("ratingStars");
  if (!starsContainer) {
    return;
  }

  [...starsContainer.children].forEach((button, index) => {
    button.classList.toggle("is-active", index < 5);
  });
}

async function loadReviews() {
  const reviewsList = document.getElementById("reviewsList");
  const averageRating = document.getElementById("averageRating");

  if (!reviewsList) {
    return;
  }

  try {
    const response = await fetch(`${API_BASE}/reviews`);
    if (!response.ok) {
      const errorText = await parseErrorText(response);
      throw new Error(errorText || "Unable to fetch reviews.");
    }

    const result = await parseJsonResponse(response, { success: true, data: [] });
    if (!result.success) {
      throw new Error(result.message || "Unable to fetch reviews.");
    }

    const reviews = Array.isArray(result.data) ? result.data : [];

    reviewsList.innerHTML = "";

    if (!reviews.length) {
      reviewsList.innerHTML = '<div class="empty-state md:col-span-2">No reviews yet. Be the first to share your experience.</div>';
      if (averageRating) {
        averageRating.textContent = "5.0";
      }
      return;
    }

    const average = reviews.reduce((sum, item) => sum + item.rating, 0) / reviews.length;
    if (averageRating) {
      averageRating.textContent = average.toFixed(1);
    }

    reviews.forEach((review) => {
      const article = document.createElement("article");
      article.className = "review-card";
      article.innerHTML = `
        <div class="mb-4 flex items-center justify-between gap-4">
          <div>
            <h3 class="text-lg text-bark">${escapeHtml(review.name)}</h3>
            <p class="mt-1 text-xs uppercase tracking-[0.25em] text-mocha/60">${formatDate(review.createdAt)}</p>
          </div>
          <div class="flex text-[#e0ab25]">${renderStars(review.rating)}</div>
        </div>
        <p>${escapeHtml(review.comment)}</p>
      `;
      reviewsList.appendChild(article);
    });

    if (window.lucide) {
      window.lucide.createIcons();
    }
  } catch (error) {
    reviewsList.innerHTML = `<div class="empty-state md:col-span-2">${escapeHtml(error.message)}</div>`;
  }
}

function initializeAppointmentForm() {
  const appointmentForm = document.getElementById("appointmentForm");
  const messageElement = document.getElementById("appointmentMessage");
  const dateInput = document.getElementById("date");

  if (!appointmentForm || !messageElement) {
    return;
  }

  if (dateInput) {
    dateInput.min = new Date().toISOString().split("T")[0];
  }

  appointmentForm.addEventListener("submit", async (event) => {
    event.preventDefault();
    const formData = new FormData(appointmentForm);
    const payload = {
      name: formData.get("name")?.toString().trim(),
      phone: formData.get("phone")?.toString().trim(),
      petType: formData.get("petType")?.toString().trim(),
      date: formData.get("date")?.toString(),
      message: formData.get("message")?.toString().trim()
    };

    if (!payload.name || !payload.petType || !payload.date || !payload.message) {
      setMessage(messageElement, "Please complete all appointment details.", false);
      return;
    }

    if (!/^\d{10}$/.test(payload.phone || "")) {
      setMessage(messageElement, "Please enter a valid 10-digit phone number.", false);
      return;
    }

    try {
      const response = await fetch(`${API_BASE}/appointments`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify(payload)
      });
      const result = await parseJsonResponse(response);

      if (!response.ok) {
        throw new Error(result.message || "Unable to submit appointment.");
      }

      if (!result.success) {
        throw new Error(result.message || "Unable to submit appointment.");
      }

      appointmentForm.reset();
      if (dateInput) {
        dateInput.min = new Date().toISOString().split("T")[0];
      }
      setMessage(messageElement, "Appointment request submitted. The clinic will contact you shortly.", true);
    } catch (error) {
      setMessage(messageElement, error.message, false);
    }
  });
}

function initializeAdminPanel() {
  const loginForm = document.getElementById("adminLoginForm");
  const loginSection = document.getElementById("adminLoginSection");
  const dashboardSection = document.getElementById("adminDashboardSection");
  const loginMessage = document.getElementById("adminLoginMessage");
  const logoutButton = document.getElementById("logoutButton");

  if (!loginForm || !loginSection || !dashboardSection || !loginMessage || !logoutButton) {
    return;
  }

  const token = localStorage.getItem(ADMIN_TOKEN_KEY);
  if (token) {
    showDashboard();
    loadAdminData();
  }

  loginForm.addEventListener("submit", async (event) => {
    event.preventDefault();
    const formData = new FormData(loginForm);
    const payload = {
      username: formData.get("username")?.toString().trim(),
      password: formData.get("password")?.toString()
    };

    try {
      const response = await fetch(`${API_BASE}/admin/login`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify(payload)
      });
      const result = await parseJsonResponse(response);

      if (!response.ok) {
        throw new Error(result.message || "Login failed.");
      }

      if (!result.success || !result.token) {
        throw new Error(result.message || "Login failed.");
      }

      localStorage.setItem(ADMIN_TOKEN_KEY, result.token);
      loginForm.reset();
      setMessage(loginMessage, "Login successful.", true);
      showDashboard();
      await loadAdminData();
    } catch (error) {
      setMessage(loginMessage, error.message, false);
    }
  });

  logoutButton.addEventListener("click", () => {
    localStorage.removeItem(ADMIN_TOKEN_KEY);
    dashboardSection.classList.add("hidden");
    loginSection.classList.remove("hidden");
    logoutButton.classList.add("hidden");
  });

  function showDashboard() {
    loginSection.classList.add("hidden");
    dashboardSection.classList.remove("hidden");
    logoutButton.classList.remove("hidden");
  }
}

async function loadAdminData() {
  const token = localStorage.getItem(ADMIN_TOKEN_KEY);
  if (!token) {
    return;
  }

  const appointmentsTable = document.getElementById("appointmentsTable");
  const reviewsTable = document.getElementById("reviewsTable");
  const appointmentsCount = document.getElementById("appointmentsCount");
  const reviewsCount = document.getElementById("reviewsCount");

  try {
    const [appointmentsResponse, reviewsResponse] = await Promise.all([
      fetch(`${API_BASE}/appointments`, {
        headers: { Authorization: `Bearer ${token}` }
      }),
      fetch(`${API_BASE}/reviews`, {
        headers: { Authorization: `Bearer ${token}` }
      })
    ]);

    if (appointmentsResponse.status === 401 || reviewsResponse.status === 401) {
      localStorage.removeItem(ADMIN_TOKEN_KEY);
      window.location.reload();
      return;
    }

    if (!appointmentsResponse.ok || !reviewsResponse.ok) {
      const [appointmentsError, reviewsError] = await Promise.all([
        parseErrorText(appointmentsResponse),
        parseErrorText(reviewsResponse)
      ]);
      throw new Error(
        appointmentsError ||
        reviewsError ||
        "Unable to load dashboard data."
      );
    }

    const [appointments, reviews] = await Promise.all([
      parseJsonResponse(appointmentsResponse, { success: true, data: [] }),
      parseJsonResponse(reviewsResponse, { success: true, data: [] })
    ]);

    if (!appointments.success || !reviews.success) {
      throw new Error(
        appointments.message ||
        reviews.message ||
        "Unable to load dashboard data."
      );
    }

    const appointmentItems = Array.isArray(appointments.data) ? appointments.data : [];
    const reviewItems = Array.isArray(reviews.data) ? reviews.data : [];

    appointmentsCount.textContent = String(appointmentItems.length);
    reviewsCount.textContent = String(reviewItems.length);

    renderAdminItems(appointmentsTable, appointmentItems, "appointment");
    renderAdminItems(reviewsTable, reviewItems, "review");
  } catch (error) {
    if (appointmentsTable) {
      appointmentsTable.innerHTML = `<div class="empty-state">${escapeHtml(error.message)}</div>`;
    }
    if (reviewsTable) {
      reviewsTable.innerHTML = `<div class="empty-state">${escapeHtml(error.message)}</div>`;
    }
  }
}

function renderAdminItems(container, items, type) {
  if (!container) {
    return;
  }

  if (!items.length) {
    container.innerHTML = `<div class="empty-state">No ${type}s available.</div>`;
    return;
  }

  container.innerHTML = "";
  items.forEach((item) => {
    const wrapper = document.createElement("article");
    wrapper.className = "admin-item";

    if (type === "appointment") {
      wrapper.innerHTML = `
        <div class="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <h3 class="text-lg text-bark">${escapeHtml(item.name)} <span class="text-sm text-mocha/70">(${escapeHtml(item.petType)})</span></h3>
            <p><strong class="font-medium text-bark">Phone:</strong> ${escapeHtml(item.phone)}</p>
            <p><strong class="font-medium text-bark">Date:</strong> ${formatDate(item.date)}</p>
            <p>${escapeHtml(item.message)}</p>
          </div>
          <button class="rounded-full border border-red-200 px-4 py-2 text-sm text-red-600 transition hover:bg-red-50" data-delete-type="appointment" data-id="${item._id}">Delete</button>
        </div>
      `;
    } else {
      wrapper.innerHTML = `
        <div class="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <h3 class="text-lg text-bark">${escapeHtml(item.name)}</h3>
            <p><strong class="font-medium text-bark">Rating:</strong> ${escapeHtml(String(item.rating))}/5</p>
            <p><strong class="font-medium text-bark">Posted:</strong> ${formatDate(item.createdAt)}</p>
            <p>${escapeHtml(item.comment)}</p>
          </div>
          <button class="rounded-full border border-red-200 px-4 py-2 text-sm text-red-600 transition hover:bg-red-50" data-delete-type="review" data-id="${item._id}">Delete</button>
        </div>
      `;
    }

    container.appendChild(wrapper);
  });

  container.querySelectorAll("[data-delete-type]").forEach((button) => {
    button.addEventListener("click", async () => {
      const entryType = button.getAttribute("data-delete-type");
      const id = button.getAttribute("data-id");
      await deleteAdminItem(entryType, id);
    });
  });
}

async function deleteAdminItem(type, id) {
  const token = localStorage.getItem(ADMIN_TOKEN_KEY);
  if (!token) {
    return;
  }

  try {
    const endpoint = type === "appointment" ? "appointments" : "reviews";
    const response = await fetch(`${API_BASE}/${endpoint}/${id}`, {
      method: "DELETE",
      headers: {
        Authorization: `Bearer ${token}`
      }
    });
    const result = await parseJsonResponse(response);

    if (!response.ok) {
      throw new Error(result.message || "Unable to delete item.");
    }

    if (!result.success) {
      throw new Error(result.message || "Unable to delete item.");
    }

    await loadAdminData();
  } catch (error) {
    window.alert(error.message);
  }
}

function setMessage(element, message, isSuccess) {
  if (!element) {
    return;
  }

  element.textContent = message;
  element.style.color = isSuccess ? "#55715a" : "#b45309";
}

async function parseJsonResponse(response, fallback = {}) {
  const contentType = response.headers.get("content-type") || "";
  const rawText = await response.text();

  if (!rawText) {
    return fallback;
  }

  if (!contentType.includes("application/json")) {
    if (!response.ok) {
      throw new Error("API returned an unexpected response format.");
    }
    return fallback;
  }

  try {
    return JSON.parse(rawText);
  } catch (error) {
    throw new Error("Received invalid JSON from the server.");
  }
}

async function parseErrorText(response) {
  const contentType = response.headers.get("content-type") || "";
  const rawText = await response.text();

  if (!rawText) {
    return "";
  }

  if (contentType.includes("application/json")) {
    try {
      const parsed = JSON.parse(rawText);
      return parsed.message || rawText;
    } catch (error) {
      return rawText;
    }
  }

  return rawText;
}

function renderStars(rating) {
  return Array.from({ length: 5 }, (_, index) => (
    `<i data-lucide="${index < rating ? "star" : "star-off"}" class="h-4 w-4"></i>`
  )).join("");
}

function formatDate(value) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) {
    return "N/A";
  }

  return new Intl.DateTimeFormat("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric"
  }).format(date);
}

function escapeHtml(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}
