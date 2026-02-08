const reviewsList = document.querySelector("[data-reviews-list]");
const reviewsEmpty = document.querySelector("[data-reviews-empty]");
const reviewForm = document.querySelector("[data-review-form]");
const reviewSubmit = reviewForm?.querySelector("[data-review-submit]");
const reviewError = document.querySelector("[data-review-error]");

function renderReviews(reviews) {
  if (!reviewsList) return;

  reviewsList.innerHTML = "";

  if (!reviews || reviews.length === 0) {
    if (reviewsEmpty) reviewsEmpty.hidden = false;
    return;
  }

  if (reviewsEmpty) reviewsEmpty.hidden = true;

  reviews.forEach((review) => {
    const figure = document.createElement("figure");
    figure.className = "card";

    const blockquote = document.createElement("blockquote");
    blockquote.textContent = review.message;

    const caption = document.createElement("figcaption");
    const nameSpan = document.createElement("span");
    nameSpan.textContent = `— ${review.name}`;

    const ratingSpan = document.createElement("span");
    ratingSpan.className = "review-rating";
    ratingSpan.textContent = "★".repeat(review.rating || 5);

    caption.appendChild(nameSpan);
    caption.appendChild(document.createTextNode(" "));
    caption.appendChild(ratingSpan);

    figure.appendChild(blockquote);
    figure.appendChild(caption);
    reviewsList.appendChild(figure);
  });
}

async function loadReviews() {
  try {
    const res = await fetch("/api/reviews");
    if (!res.ok) throw new Error("Failed to load reviews");
    const data = await res.json();
    renderReviews(data);
  } catch (err) {
    console.error(err);
  }
}

async function handleSubmit(e) {
  e.preventDefault();
  if (!reviewForm || !reviewSubmit) return;

  const formData = new FormData(reviewForm);
  const name = formData.get("review-name")?.toString().trim();
  const rating = formData.get("review-rating")?.toString().trim();
  const message = formData.get("review-message")?.toString().trim();

  if (!name || !message) {
    if (reviewError) {
      reviewError.textContent = "Please add your name and review before submitting.";
      reviewError.hidden = false;
    }
    return;
  }

  if (reviewError) reviewError.hidden = true;
  reviewSubmit.disabled = true;
  reviewSubmit.textContent = "Sending…";

  try {
    const res = await fetch("/api/reviews", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name, rating, message }),
    });

    if (!res.ok) {
      throw new Error("Something went wrong, please try again.");
    }

    reviewForm.reset();
    await loadReviews();
    if (typeof window.refreshHeroStats === "function") window.refreshHeroStats();
  } catch (err) {
    console.error(err);
    if (reviewError) {
      reviewError.textContent = "Could not send your review. Please try again.";
      reviewError.hidden = false;
    }
  } finally {
    reviewSubmit.disabled = false;
    reviewSubmit.textContent = "Submit review";
  }
}

if (reviewForm) {
  reviewForm.addEventListener("submit", handleSubmit);
}

loadReviews();

