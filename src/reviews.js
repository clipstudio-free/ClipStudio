const EMAIL_PATTERN = /[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/i;
export function normalizeReviewSummary(row = {}) {
  const distribution = Array.from({ length: 5 }, (_, index) => {
    const value = Number(row[`rating_${index + 1}`]);
    return Number.isFinite(value) ? Math.max(0, Math.trunc(value)) : 0;
  });
  const total = Number(row.total_reviews);
  const average = Number(row.average_rating);
  return {
    total: Number.isFinite(total) ? Math.max(0, Math.trunc(total)) : 0,
    average: Number.isFinite(average) ? Math.min(5, Math.max(0, average)) : 0,
    distribution,
  };
}

function node(tag, className, text) {
  const item = document.createElement(tag);
  if (className) item.className = className;
  if (text !== undefined) item.textContent = text;
  return item;
}

async function getSummary(supabase) {
  const { data, error } = await supabase.rpc('get_review_summary');
  if (error) throw error;
  const row = Array.isArray(data) ? data[0] : data;
  return normalizeReviewSummary(row || {});
}

function summaryCard(summary, compact = false) {
  const card = node('div', compact ? 'cs-review-summary cs-review-summary-compact' : 'cs-review-summary');
  const main = node('div', 'cs-review-summary-main');
  const score = node('strong', 'cs-review-score', summary.total ? summary.average.toFixed(1) : '—');
  const stars = node('span', 'cs-review-stars', summary.total ? '★★★★★' : '☆☆☆☆☆');
  stars.setAttribute('aria-label', summary.total ? `${summary.average.toFixed(1)} out of 5 stars` : 'No ratings yet');
  main.append(score, stars, node('span', 'cs-review-total', `${summary.total} ${summary.total === 1 ? 'review' : 'reviews'}`));
  card.append(main);
  if (!compact) {
    const distribution = node('div', 'cs-review-distribution');
    for (let rating = 5; rating >= 1; rating -= 1) {
      const count = summary.distribution[rating - 1];
      const row = node('div', 'cs-review-distribution-row');
      const label = node('span', '', `${rating} ★`);
      const track = node('span', 'cs-review-track');
      const fill = node('span', 'cs-review-track-fill');
      fill.style.width = `${summary.total ? Math.min(100, count * 100 / summary.total) : 0}%`;
      track.append(fill);
      row.append(label, track, node('span', 'cs-review-count', String(count)));
      distribution.append(row);
    }
    card.append(distribution);
  }
  return card;
}

export async function mountReviewsSummary({ container, supabase }) {
  if (!container) return;
  container.replaceChildren(node('p', 'cs-review-muted', 'Loading reviews…'));
  if (!supabase) {
    container.replaceChildren(node('p', 'cs-review-muted', 'Reviews are unavailable until Supabase is configured.'));
    return;
  }
  try {
    const summary = await getSummary(supabase);
    if (container.isConnected) container.replaceChildren(summaryCard(summary, true));
  } catch {
    if (container.isConnected) container.replaceChildren(node('p', 'cs-review-muted', 'Review summary is unavailable until its database migration is applied.'));
  }
}

function publicName(value) {
  const name = String(value || '').trim().slice(0, 64);
  if (!name) return 'Anonymous creator';
  return name.replace(EMAIL_PATTERN, '[email hidden]');
}

function displayDate(value) {
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? '' : new Intl.DateTimeFormat(undefined, { dateStyle: 'medium' }).format(date);
}

function reviewCard(review) {
  const card = node('article', 'cs-review-card');
  const head = node('div', 'cs-review-card-head');
  const who = node('strong', 'cs-review-name', publicName(review.display_name));
  const dateValue = review.updated_at || review.created_at;
  const date = node('time', 'cs-review-date', displayDate(dateValue));
  if (dateValue) date.dateTime = dateValue;
  head.append(who, date);
  const rating = Math.max(1, Math.min(5, Math.trunc(Number(review.rating) || 1)));
  const stars = node('div', 'cs-review-card-stars', `${'★'.repeat(Math.max(0, Math.min(5, rating)))}${'☆'.repeat(5 - Math.max(0, Math.min(5, rating)))}`);
  stars.setAttribute('aria-label', `${rating} out of 5 stars`);
  card.append(head, stars);
  if (review.review_text) card.append(node('p', 'cs-review-text', String(review.review_text).replace(EMAIL_PATTERN, '[email hidden]').slice(0, 1000)));
  else card.append(node('p', 'cs-review-text cs-review-muted', 'Rating only'));
  return card;
}

function reviewFormMarkup() {
  return `<form class="cs-review-form" data-review-form>
    <h2>Your review</h2>
    <p class="cs-review-muted">Your review is public. Do not include private details or email addresses.</p>
    <fieldset class="cs-review-rating"><legend>Choose a rating</legend>
      ${[1, 2, 3, 4, 5].map(value => `<label title="${value} ${value === 1 ? 'star' : 'stars'}"><input type="radio" name="rating" value="${value}" required><span aria-hidden="true">${'★'.repeat(value)}</span><span class="cs-review-sr-only">${value} ${value === 1 ? 'star' : 'stars'}</span></label>`).join('')}
    </fieldset>
    <label>Public display name <span class="cs-review-optional">Optional</span><input name="display_name" maxlength="64" autocomplete="nickname" placeholder="Anonymous creator"></label>
    <label>Review text <span class="cs-review-optional">Optional</span><textarea name="review_text" rows="4" maxlength="1000" placeholder="Share your experience with ClipStudio."></textarea></label>
    <button class="btn primary" type="submit">Save review</button>
    <p class="cs-review-form-status" data-review-status role="status" aria-live="polite"></p>
  </form>`;
}

export async function mountReviewsPage({ container, supabase, user, onSignIn }) {
  if (!container) return;
  container.innerHTML = `<section class="cs-reviews-content">
    <header class="cs-reviews-heading"><span class="cs-reviews-kicker">CLIPSTUDIO / COMMUNITY</span><h1>Reviews</h1><p>Ratings and comments submitted by ClipStudio users.</p></header>
    <div data-review-summary></div>
    <section class="cs-review-editor" data-review-editor></section>
    <section class="cs-review-list-section"><div class="cs-review-list-heading"><h2>Community reviews</h2><span data-review-total></span></div><div class="cs-review-list" data-review-list aria-live="polite"></div></section>
  </section>`;
  const summaryHost = container.querySelector('[data-review-summary]');
  const editor = container.querySelector('[data-review-editor]');
  const list = container.querySelector('[data-review-list]');
  const total = container.querySelector('[data-review-total]');
  if (!supabase) {
    summaryHost.replaceChildren(node('p', 'cs-review-muted', 'Reviews are unavailable until Supabase is configured.'));
    list.replaceChildren(node('p', 'cs-review-muted', 'Reviews are unavailable until Supabase is configured.'));
    return;
  }

  if (user) editor.innerHTML = reviewFormMarkup();
  else {
    const prompt = node('div', 'cs-review-signin');
    prompt.append(node('p', '', 'Sign in to leave or update your rating.'), node('button', 'btn outline', 'Sign in'));
    prompt.querySelector('button').type = 'button';
    prompt.querySelector('button').addEventListener('click', () => onSignIn?.());
    editor.append(prompt);
  }

  async function refresh() {
    try {
      const [summary, reviewsResult] = await Promise.all([
        getSummary(supabase),
        supabase.from('published_reviews').select('rating,review_text,display_name,created_at,updated_at').order('updated_at', { ascending: false }).limit(100),
      ]);
      if (reviewsResult.error) throw reviewsResult.error;
      if (!container.isConnected) return;
      summaryHost.replaceChildren(summaryCard(summary));
      total.textContent = String(summary.total);
      const reviews = reviewsResult.data || [];
      list.replaceChildren();
      if (!reviews.length) list.append(node('p', 'cs-review-empty', 'No reviews have been submitted yet.'));
      else reviews.forEach(review => list.append(reviewCard(review)));
    } catch {
      if (!container.isConnected) return;
      summaryHost.replaceChildren(node('p', 'cs-review-muted', 'Review data is unavailable until the local reviews migration is applied.'));
      list.replaceChildren(node('p', 'cs-review-muted', 'Review data is unavailable.'));
    }
  }

  if (user) {
    const form = editor.querySelector('[data-review-form]');
    const status = editor.querySelector('[data-review-status]');
    let hasSavedReview = false;
    let reviewLoadFailed = false;
    try {
      const { data, error } = await supabase.from('reviews').select('rating,review_text,display_name').eq('user_id', user.id).maybeSingle();
      if (error) throw error;
      if (data && form?.isConnected) {
        hasSavedReview = true;
        form.elements.rating.value = String(data.rating);
        form.elements.display_name.value = data.display_name || '';
        form.elements.review_text.value = data.review_text || '';
        form.querySelector('button[type="submit"]').textContent = 'Update review';
      }
    } catch {
      reviewLoadFailed = true;
      if (status) status.textContent = 'Your saved review could not be loaded.';
    }
    form?.addEventListener('submit', async event => {
      event.preventDefault();
      const submit = form.querySelector('button[type="submit"]');
      const rating = Number(new FormData(form).get('rating'));
      const displayName = String(form.elements.display_name.value || '').trim();
      const reviewText = String(form.elements.review_text.value || '').trim();
      if (!Number.isInteger(rating) || rating < 1 || rating > 5) {
        status.textContent = 'Choose a rating from 1 to 5 stars.';
        return;
      }
      if (EMAIL_PATTERN.test(displayName) || EMAIL_PATTERN.test(reviewText)) {
        status.textContent = 'Remove email addresses before publishing your review.';
        return;
      }
      if (reviewLoadFailed) {
        status.textContent = 'Reload this page before saving so your existing review is not overwritten.';
        return;
      }
      submit.disabled = true;
      status.textContent = 'Saving…';
      try {
        const review = {
          rating,
          display_name: displayName || null,
          review_text: reviewText || null,
        };
        const result = hasSavedReview
          ? await supabase.from('reviews').update(review).eq('user_id', user.id).select('user_id').maybeSingle()
          : await supabase.from('reviews').insert({ user_id: user.id, ...review }).select('user_id').single();
        const { data, error } = result;
        if (error) throw error;
        if (!data) throw new Error('Review was not saved.');
        hasSavedReview = true;
        form.querySelectorAll('input[name="rating"]').forEach(input => input.checked = Number(input.value) === rating);
        submit.textContent = 'Update review';
        status.textContent = 'Review saved. You can update it any time.';
        await refresh();
      } catch {
        status.textContent = 'Could not save the review. Check the reviews migration and your connection.';
      } finally {
        submit.disabled = false;
      }
    });
  }
  await refresh();
}
