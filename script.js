/* =====================================================
   FRESHPLATE - Recipe Box & Meal Planner
   script.js  (PART 3A)
   ===================================================== */

/* ---------- 1. CONSTANTS & STORAGE HELPERS ---------- */
const KEYS = {
  users: 'rb_users',
  recipes: 'rb_recipes',
  plans: 'rb_plans',
  requests: 'rb_requests',
  session: 'rb_session'
};
const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
const MEALS = ['Breakfast', 'Lunch', 'Dinner', 'Snacks'];
const STATUSES = ['Pending', 'Approved', 'Rejected', 'Completed'];
const CAT_ICONS = { Breakfast: '🍳', Lunch: '🍛', Dinner: '🍝', Snacks: '🍿' };

let currentUser = null;

function $(id) { return document.getElementById(id); }

function load(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch (e) {
    return fallback;
  }
}
function save(key, value) { localStorage.setItem(key, JSON.stringify(value)); }
function uid() { return Date.now().toString(36) + Math.random().toString(36).slice(2, 7); }

function esc(str) {
  const d = document.createElement('div');
  d.textContent = str == null ? '' : String(str);
  return d.innerHTML.replace(/"/g, '&quot;');
}

function toast(message, type) {
  const t = document.createElement('div');
  t.className = 'toast ' + (type || 'success');
  t.textContent = message;
  $('toast-container').appendChild(t);
  setTimeout(function () { t.remove(); }, 3000);
}

function setError(id, message) { $(id).textContent = message; }

function getUsers() { return load(KEYS.users, []); }
function getRecipes() { return load(KEYS.recipes, []); }
function getRequests() { return load(KEYS.requests, []); }
function getPlans() { return load(KEYS.plans, {}); }

/* ---------- 2. SEED DEMO DATA (runs only first time) ---------- */
function makeRecipe(id, name, category, time, difficulty, ingredients, instructions) {
  return { id: id, name: name, category: category, time: time, difficulty: difficulty,
           ingredients: ingredients, instructions: instructions, image: '' };
}

function seedData() {
  if (!load(KEYS.users, null)) {
    save(KEYS.users, [
      { id: 'u1', name: 'Admin', email: 'admin@recipebox.com', password: 'Admin@123', role: 'admin' },
      { id: 'u2', name: 'Demo Customer', email: 'customer@recipebox.com', password: 'Customer@123', role: 'customer' }
    ]);
  }
  if (!load(KEYS.recipes, null)) {
    save(KEYS.recipes, [
      makeRecipe('r1', 'Veg Poha', 'Breakfast', 15, 'Easy',
        '2 cups flattened rice (poha)\n1 onion, chopped\n1 potato, diced\n1 tsp mustard seeds\nCurry leaves\nTurmeric and salt\nLemon juice',
        'Rinse poha and drain.\nTemper mustard seeds and curry leaves in oil.\nAdd onion and potato, cook until soft.\nAdd turmeric, salt and poha, mix gently.\nFinish with lemon juice and serve hot.'),
      makeRecipe('r2', 'Masala Oats Bowl', 'Breakfast', 10, 'Easy',
        '1 cup oats\n1 tomato, chopped\n1 carrot, grated\n1 tsp cumin seeds\nSalt and pepper',
        'Heat oil and add cumin.\nAdd tomato and carrot, cook 2 minutes.\nAdd oats and 2 cups water.\nCook for 5 minutes, season and serve.'),
      makeRecipe('r3', 'Paneer Butter Masala', 'Dinner', 40, 'Medium',
        '250g paneer cubes\n3 tomatoes\n1 onion\n2 tbsp butter\n1/2 cup cream\nGinger garlic paste\nGaram masala and salt',
        'Blend tomato and onion into a puree.\nCook puree with butter and ginger garlic paste.\nAdd spices and simmer for 10 minutes.\nAdd paneer and cream, cook 5 minutes.\nServe with naan or roti.'),
      makeRecipe('r4', 'Dal Tadka with Rice', 'Lunch', 35, 'Easy',
        '1 cup toor dal\n1 cup rice\n1 tomato\n1 tsp cumin seeds\n3 garlic cloves\nTurmeric, chilli powder, salt',
        'Pressure cook dal with turmeric.\nCook rice separately.\nHeat ghee, add cumin, garlic and chilli powder.\nPour tadka over the dal and serve with rice.'),
      makeRecipe('r5', 'Veg Pulao', 'Lunch', 30, 'Medium',
        '1 cup basmati rice\nMixed vegetables (1 cup)\n1 onion\nWhole spices (bay leaf, cloves, cardamom)\n2 cups water\nSalt',
        'Saute whole spices and onion in ghee.\nAdd vegetables and washed rice.\nAdd water and salt.\nCook covered until rice is fluffy.'),
      makeRecipe('r6', 'Pasta Arrabbiata', 'Dinner', 25, 'Medium',
        '200g penne pasta\n4 tomatoes\n4 garlic cloves\n1 tsp chilli flakes\nOlive oil\nBasil leaves\nSalt',
        'Boil pasta until al dente.\nSaute garlic and chilli flakes in olive oil.\nAdd chopped tomatoes and cook into a sauce.\nToss pasta in the sauce, top with basil.'),
      makeRecipe('r7', 'Fruit Yogurt Parfait', 'Snacks', 5, 'Easy',
        '1 cup curd/yogurt\n1 banana, sliced\n1/2 cup berries\n2 tbsp honey\n3 tbsp granola',
        'Layer yogurt in a glass.\nAdd fruit and granola.\nRepeat the layers.\nDrizzle honey on top.'),
      makeRecipe('r8', 'Crispy Corn Chaat', 'Snacks', 20, 'Easy',
        '1 cup sweet corn\n1 onion\n1 tomato\nChaat masala\nLemon juice\nCoriander leaves\nOil for frying',
        'Boil corn for 5 minutes and drain.\nShallow fry corn until crisp.\nMix with onion and tomato.\nAdd chaat masala, lemon and coriander.')
    ]);
  }
  if (!load(KEYS.plans, null)) { save(KEYS.plans, {}); }
  if (!load(KEYS.requests, null)) {
    save(KEYS.requests, [
      { id: 'q1', userId: 'u2', userName: 'Demo Customer', title: 'High protein dinner ideas',
        type: 'Recipe Request', details: 'Please add 2-3 high protein vegetarian dinners.',
        status: 'Pending', date: new Date().toLocaleDateString() },
      { id: 'q2', userId: 'u2', userName: 'Demo Customer', title: 'Weekly plan for weight loss',
        type: 'Meal Plan Request', details: 'Need a light 7-day meal plan.',
        status: 'Approved', date: new Date().toLocaleDateString() }
    ]);
  }
}

/* ---------- 3. AUTH (LOGIN / REGISTER / LOGOUT) ---------- */
function switchTab(which) {
  const isLogin = which === 'login';
  $('tab-login').classList.toggle('active', isLogin);
  $('tab-register').classList.toggle('active', !isLogin);
  $('login-form').classList.toggle('hidden', !isLogin);
  $('register-form').classList.toggle('hidden', isLogin);
  setError('login-error', '');
  setError('register-error', '');
}

$('tab-login').addEventListener('click', function () { switchTab('login'); });
$('tab-register').addEventListener('click', function () { switchTab('register'); });

function isValidEmail(email) { return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email); }

$('register-form').addEventListener('submit', function (e) {
  e.preventDefault();
  const name = $('reg-name').value.trim();
  const email = $('reg-email').value.trim().toLowerCase();
  const pass = $('reg-password').value;
  const confirm = $('reg-confirm').value;

  if (!name || !email || !pass || !confirm) { return setError('register-error', 'All fields are required.'); }
  if (name.length < 2) { return setError('register-error', 'Name must be at least 2 characters.'); }
  if (!isValidEmail(email)) { return setError('register-error', 'Please enter a valid email address.'); }
  if (pass.length < 6) { return setError('register-error', 'Password must be at least 6 characters.'); }
  if (!/[A-Za-z]/.test(pass) || !/[0-9]/.test(pass)) {
    return setError('register-error', 'Password must contain at least one letter and one number.');
  }
  if (pass !== confirm) { return setError('register-error', 'Passwords do not match.'); }

  const users = getUsers();
  if (users.some(function (u) { return u.email === email; })) {
    return setError('register-error', 'An account with this email already exists.');
  }

  users.push({ id: uid(), name: name, email: email, password: pass, role: 'customer' });
  save(KEYS.users, users);

  $('register-form').reset();
  switchTab('login');
  $('login-email').value = email;
  toast('Registration successful! Please login.');
});

$('login-form').addEventListener('submit', function (e) {
  e.preventDefault();
  const email = $('login-email').value.trim().toLowerCase();
  const pass = $('login-password').value;

  if (!email || !pass) { return setError('login-error', 'Email and password are required.'); }
  if (!isValidEmail(email)) { return setError('login-error', 'Please enter a valid email address.'); }

  const user = getUsers().find(function (u) { return u.email === email && u.password === pass; });
  if (!user) { return setError('login-error', 'Wrong email or password.'); }

  save(KEYS.session, user.id);
  $('login-form').reset();
  setError('login-error', '');
  startApp();
  toast('Welcome back, ' + user.name + '!');
});

$('logout-btn').addEventListener('click', function () {
  localStorage.removeItem(KEYS.session);
  currentUser = null;
  document.body.classList.remove('role-admin', 'role-customer');
  $('app-section').classList.add('hidden');
  $('auth-section').classList.remove('hidden');
  switchTab('login');
  toast('You have been logged out.');
});

function startApp() {
  const id = load(KEYS.session, null);
  currentUser = getUsers().find(function (u) { return u.id === id; }) || null;
  if (!currentUser) { return; }

  const isAdmin = currentUser.role === 'admin';
  document.body.classList.remove('role-admin', 'role-customer');
  document.body.classList.add(isAdmin ? 'role-admin' : 'role-customer');

  $('user-info').textContent = '👤 ' + currentUser.name + ' (' + currentUser.role + ')';
  document.querySelector('.nav-btn[data-view="reports"]').classList.toggle('hidden', !isAdmin);

  $('auth-section').classList.add('hidden');
  $('app-section').classList.remove('hidden');
  showView('dashboard');
}

/* ---------- 4. NAVIGATION ---------- */
const VIEW_RENDERERS = {
  dashboard: 'renderDashboard',
  recipes: 'renderRecipes',
  planner: 'renderPlanner',
  requests: 'renderRequests',
  reports: 'renderReports'
};

function showView(name) {
  if (name === 'reports' && (!currentUser || currentUser.role !== 'admin')) { name = 'dashboard'; }

  document.querySelectorAll('.view').forEach(function (v) { v.classList.add('hidden'); });
  $('view-' + name).classList.remove('hidden');
  document.querySelectorAll('.nav-btn').forEach(function (b) {
    b.classList.toggle('active', b.dataset.view === name);
  });
  $('nav-links').classList.remove('open');

  const fnName = VIEW_RENDERERS[name];
  if (typeof window[fnName] === 'function') { window[fnName](); }
}

document.querySelectorAll('.nav-btn').forEach(function (btn) {
  btn.addEventListener('click', function () { showView(btn.dataset.view); });
});

$('nav-toggle').addEventListener('click', function () {
  $('nav-links').classList.toggle('open');
});

/* ---------- 5. RECIPES: LIST, SEARCH, FILTER ---------- */
function getFilteredRecipes() {
  const q = $('search-input').value.trim().toLowerCase();
  const cat = $('filter-category').value;
  const time = $('filter-time').value;
  const diff = $('filter-difficulty').value;

  return getRecipes().filter(function (r) {
    if (q && r.name.toLowerCase().indexOf(q) === -1) { return false; }
    if (cat && r.category !== cat) { return false; }
    if (diff && r.difficulty !== diff) { return false; }
    if (time) {
      const t = Number(r.time);
      if (time === '61') { if (t <= 60) { return false; } }
      else if (t > Number(time)) { return false; }
    }
    return true;
  });
}

function renderRecipes() {
  const list = getFilteredRecipes();
  const total = getRecipes().length;
  const isAdmin = currentUser && currentUser.role === 'admin';
  const grid = $('recipe-grid');

  $('recipe-count').textContent = 'Showing ' + list.length + ' of ' + total + ' recipes';
  $('recipe-empty').classList.toggle('hidden', list.length !== 0);

  grid.innerHTML = list.map(function (r) {
    const icon = CAT_ICONS[r.category] || '🍽️';
    const imgHtml = r.image
      ? '<img src="' + esc(r.image) + '" alt="' + esc(r.name) + '" onerror="this.parentNode.innerHTML=\'' + icon + '\'">'
      : icon;
    const adminBtns = isAdmin
      ? '<button type="button" class="btn btn-outline btn-small" data-action="edit" data-id="' + r.id + '">✏️ Edit</button>' +
        '<button type="button" class="btn btn-danger btn-small" data-action="delete" data-id="' + r.id + '">🗑 Delete</button>'
      : '';
    return '<div class="recipe-card">' +
      '<div class="recipe-img cat-' + esc(r.category) + '">' + imgHtml + '</div>' +
      '<div class="recipe-body">' +
        '<h3>' + esc(r.name) + '</h3>' +
        '<div class="meta">' +
          '<span class="badge">' + esc(r.category) + '</span>' +
          '<span class="badge">⏱ ' + esc(r.time) + ' min</span>' +
          '<span class="badge ' + esc(r.difficulty) + '">' + esc(r.difficulty) + '</span>' +
        '</div>' +
        '<div class="card-actions">' +
          '<button type="button" class="btn btn-outline btn-small" data-action="view" data-id="' + r.id + '">👁 View</button>' +
          adminBtns +
        '</div>' +
      '</div></div>';
  }).join('');
}

$('search-input').addEventListener('input', renderRecipes);
$('filter-category').addEventListener('change', renderRecipes);
$('filter-time').addEventListener('change', renderRecipes);
$('filter-difficulty').addEventListener('change', renderRecipes);
$('clear-filters').addEventListener('click', function () {
  $('search-input').value = '';
  $('filter-category').value = '';
  $('filter-time').value = '';
  $('filter-difficulty').value = '';
  renderRecipes();
});

/* Card buttons (View / Edit / Delete) */
$('recipe-grid').addEventListener('click', function (e) {
  const btn = e.target.closest('button[data-action]');
  if (!btn) { return; }
  const id = btn.dataset.id;
  if (btn.dataset.action === 'view') { openViewModal(id); }
  if (btn.dataset.action === 'edit') { openRecipeModal(id); }
  if (btn.dataset.action === 'delete') { deleteRecipe(id); }
});

/* ---------- 6. RECIPES: ADD / EDIT / DELETE ---------- */
function openRecipeModal(id) {
  if (!currentUser || currentUser.role !== 'admin') { return; }
  setError('recipe-error', '');
  $('recipe-form').reset();
  $('recipe-id').value = '';
  $('recipe-modal-title').textContent = 'Add Recipe';

  if (id) {
    const r = getRecipes().find(function (x) { return x.id === id; });
    if (!r) { return; }
    $('recipe-modal-title').textContent = 'Edit Recipe';
    $('recipe-id').value = r.id;
    $('recipe-name').value = r.name;
    $('recipe-category').value = r.category;
    $('recipe-time').value = r.time;
    $('recipe-difficulty').value = r.difficulty;
    $('recipe-image').value = r.image || '';
    $('recipe-ingredients').value = r.ingredients;
    $('recipe-instructions').value = r.instructions;
  }
  $('recipe-modal').classList.remove('hidden');
}

function closeRecipeModal() { $('recipe-modal').classList.add('hidden'); }

$('add-recipe-btn').addEventListener('click', function () { openRecipeModal(); });
$('recipe-modal-close').addEventListener('click', closeRecipeModal);
$('recipe-cancel').addEventListener('click', closeRecipeModal);

$('recipe-form').addEventListener('submit', function (e) {
  e.preventDefault();
  if (!currentUser || currentUser.role !== 'admin') { return; }

  const id = $('recipe-id').value;
  const name = $('recipe-name').value.trim();
  const category = $('recipe-category').value;
  const time = Number($('recipe-time').value);
  const difficulty = $('recipe-difficulty').value;
  const image = $('recipe-image').value.trim();
  const ingredients = $('recipe-ingredients').value.trim();
  const instructions = $('recipe-instructions').value.trim();

  if (!name) { return setError('recipe-error', 'Recipe name is required.'); }
  if (!time || time < 1) { return setError('recipe-error', 'Enter a valid cooking time (minimum 1 minute).'); }
  if (!ingredients) { return setError('recipe-error', 'Ingredients are required.'); }
  if (!instructions) { return setError('recipe-error', 'Preparation instructions are required.'); }
  if (image && !/^https?:\/\//i.test(image)) {
    return setError('recipe-error', 'Image URL must start with http:// or https:// (or leave it empty).');
  }

  const recipes = getRecipes();
  if (id) {
    const idx = recipes.findIndex(function (x) { return x.id === id; });
    if (idx === -1) { return setError('recipe-error', 'Recipe not found.'); }
    recipes[idx] = { id: id, name: name, category: category, time: time, difficulty: difficulty,
                     image: image, ingredients: ingredients, instructions: instructions };
    toast('Recipe updated successfully!');
  } else {
    recipes.push({ id: uid(), name: name, category: category, time: time, difficulty: difficulty,
                   image: image, ingredients: ingredients, instructions: instructions });
    toast('Recipe added successfully!');
  }
  save(KEYS.recipes, recipes);
  closeRecipeModal();
  renderRecipes();
});

function deleteRecipe(id) {
  if (!currentUser || currentUser.role !== 'admin') { return; }
  const r = getRecipes().find(function (x) { return x.id === id; });
  if (!r) { return; }
  if (!confirm('Delete "' + r.name + '"? This cannot be undone.')) { return; }

  save(KEYS.recipes, getRecipes().filter(function (x) { return x.id !== id; }));

  /* also remove this recipe from every user's meal plan */
  const plans = getPlans();
  Object.keys(plans).forEach(function (userId) {
    DAYS.forEach(function (day) {
      if (plans[userId] && plans[userId][day]) {
        MEALS.forEach(function (meal) {
          if (plans[userId][day][meal] === id) { delete plans[userId][day][meal]; }
        });
      }
    });
  });
  save(KEYS.plans, plans);

  toast('Recipe deleted.');
  renderRecipes();
}

/* ---------- 7. VIEW RECIPE DETAILS ---------- */
function openViewModal(id) {
  const r = getRecipes().find(function (x) { return x.id === id; });
  if (!r) { return; }
  $('view-modal-title').textContent = r.name;

  const items = r.ingredients.split('\n').filter(function (l) { return l.trim(); })
    .map(function (l) { return '<li>' + esc(l.trim()) + '</li>'; }).join('');

  $('view-body').innerHTML =
    '<div class="meta">' +
      '<span class="badge">' + esc(r.category) + '</span>' +
      '<span class="badge">⏱ ' + esc(r.time) + ' min</span>' +
      '<span class="badge ' + esc(r.difficulty) + '">' + esc(r.difficulty) + '</span>' +
    '</div>' +
    '<div class="view-section"><h3>Ingredients</h3><ul style="padding-left:20px">' + items + '</ul></div>' +
    '<div class="view-section"><h3>Preparation</h3><p>' + esc(r.instructions) + '</p></div>';

  $('view-modal').classList.remove('hidden');
}

$('view-modal-close').addEventListener('click', function () { $('view-modal').classList.add('hidden'); });

/* ---------- 8. MODAL EXTRAS (click outside / Esc key) ---------- */
document.querySelectorAll('.modal').forEach(function (modal) {
  modal.addEventListener('click', function (e) {
    if (e.target === modal) { modal.classList.add('hidden'); }
  });
});
document.addEventListener('keydown', function (e) {
  if (e.key === 'Escape') {
    document.querySelectorAll('.modal').forEach(function (m) { m.classList.add('hidden'); });
  }
});

/* ---------- 9. START THE APP ---------- */
window.addEventListener('load', function () {
  seedData();
  if (load(KEYS.session, null)) { startApp(); }
});

/* ===== END OF PART 3A (paste Part 3B below this line) ===== */

/* =====================================================
   PART 3B - Planner, Requests, Dashboard, Reports
   ===================================================== */

/* ---------- 10. MEAL PLANNER ---------- */
function getMyPlan() {
  const plans = getPlans();
  return (currentUser && plans[currentUser.id]) ? plans[currentUser.id] : {};
}

function renderPlanner() {
  if (!currentUser) { return; }
  const plan = getMyPlan();
  const recipes = getRecipes();
  let html = '<div class="planner-head">Meal</div>';

  DAYS.forEach(function (day) {
    html += '<div class="planner-head">' + day + '</div>';
  });

  MEALS.forEach(function (meal) {
    html += '<div class="planner-label">' + CAT_ICONS[meal] + ' ' + meal + '</div>';
    DAYS.forEach(function (day) {
      const recipeId = plan[day] ? plan[day][meal] : null;
      const recipe = recipeId ? recipes.find(function (r) { return r.id === recipeId; }) : null;
      if (recipe) {
        html += '<div class="planner-slot filled" data-day="' + day + '" data-meal="' + meal + '">' + esc(recipe.name) + '</div>';
      } else {
        html += '<div class="planner-slot" data-day="' + day + '" data-meal="' + meal + '">+ Add</div>';
      }
    });
  });

  $('planner-grid').innerHTML = html;
}

$('planner-grid').addEventListener('click', function (e) {
  const slot = e.target.closest('.planner-slot');
  if (!slot) { return; }
  openPlanModal(slot.dataset.day, slot.dataset.meal);
});

function openPlanModal(day, meal) {
  const recipes = getRecipes();
  const matching = recipes.filter(function (r) { return r.category === meal; });
  const list = matching.length ? matching : recipes;
  const plan = getMyPlan();
  const current = plan[day] ? plan[day][meal] : '';

  $('plan-modal-title').textContent = meal + ' - ' + day;
  $('plan-day').value = day;
  $('plan-meal').value = meal;
  setError('plan-error', '');

  $('plan-recipe').innerHTML = '<option value="">-- Select a recipe --</option>' +
    list.map(function (r) {
      return '<option value="' + r.id + '">' + esc(r.name) + ' (' + esc(r.time) + ' min)</option>';
    }).join('');
  $('plan-recipe').value = current || '';

  $('plan-modal').classList.remove('hidden');
}

function closePlanModal() { $('plan-modal').classList.add('hidden'); }
$('plan-modal-close').addEventListener('click', closePlanModal);

$('plan-save').addEventListener('click', function () {
  const day = $('plan-day').value;
  const meal = $('plan-meal').value;
  const recipeId = $('plan-recipe').value;

  if (!recipeId) { return setError('plan-error', 'Please select a recipe.'); }

  const plans = getPlans();
  if (!plans[currentUser.id]) { plans[currentUser.id] = {}; }
  if (!plans[currentUser.id][day]) { plans[currentUser.id][day] = {}; }
  plans[currentUser.id][day][meal] = recipeId;
  save(KEYS.plans, plans);

  closePlanModal();
  renderPlanner();
  toast('Meal saved for ' + day + ' ' + meal + '.');
});

$('plan-remove').addEventListener('click', function () {
  const day = $('plan-day').value;
  const meal = $('plan-meal').value;
  const plans = getPlans();
  const has = plans[currentUser.id] && plans[currentUser.id][day] && plans[currentUser.id][day][meal];

  if (!has) { return setError('plan-error', 'This slot is already empty.'); }

  delete plans[currentUser.id][day][meal];
  save(KEYS.plans, plans);

  closePlanModal();
  renderPlanner();
  toast('Meal removed from plan.');
});

$('clear-plan-btn').addEventListener('click', function () {
  if (!confirm('Clear your whole weekly plan?')) { return; }
  const plans = getPlans();
  delete plans[currentUser.id];
  save(KEYS.plans, plans);
  renderPlanner();
  toast('Weekly plan cleared.');
});

function countPlannedMeals(plan) {
  const ids = getRecipes().map(function (r) { return r.id; });
  let count = 0;
  DAYS.forEach(function (day) {
    MEALS.forEach(function (meal) {
      if (plan[day] && plan[day][meal] && ids.indexOf(plan[day][meal]) !== -1) { count++; }
    });
  });
  return count;
}

/* ---------- 11. REQUESTS ---------- */
function renderRequests() {
  if (!currentUser) { return; }
  const isAdmin = currentUser.role === 'admin';
  $('requests-title').textContent = isAdmin ? 'All Customer Requests' : 'My Requests';

  let list = getRequests();
  if (!isAdmin) {
    list = list.filter(function (q) { return q.userId === currentUser.id; });
  }
  list = list.slice().reverse();

  if (list.length === 0) {
    $('requests-list').innerHTML = '<p class="empty">No requests yet.</p>';
    return;
  }

  let html = '<table><thead><tr><th>Title</th><th>Type</th><th>Details</th>' +
    (isAdmin ? '<th>Customer</th>' : '') + '<th>Date</th><th>Status</th></tr></thead><tbody>';

  list.forEach(function (q) {
    let statusCell;
    if (isAdmin) {
      statusCell = '<select class="status-select" data-id="' + q.id + '">' +
        STATUSES.map(function (s) {
          return '<option value="' + s + '"' + (s === q.status ? ' selected' : '') + '>' + s + '</option>';
        }).join('') + '</select>';
    } else {
      statusCell = '<span class="status ' + q.status + '">' + q.status + '</span>';
    }
    html += '<tr><td>' + esc(q.title) + '</td><td>' + esc(q.type) + '</td><td>' + esc(q.details) + '</td>' +
      (isAdmin ? '<td>' + esc(q.userName) + '</td>' : '') +
      '<td>' + esc(q.date) + '</td><td>' + statusCell + '</td></tr>';
  });

  html += '</tbody></table>';
  $('requests-list').innerHTML = html;
}

$('request-form').addEventListener('submit', function (e) {
  e.preventDefault();
  if (!currentUser || currentUser.role !== 'customer') { return; }

  const title = $('req-title').value.trim();
  const type = $('req-type').value;
  const details = $('req-details').value.trim();

  if (!title || !details) { return setError('request-error', 'Title and details are required.'); }
  if (title.length < 4) { return setError('request-error', 'Title must be at least 4 characters.'); }
  if (details.length < 10) { return setError('request-error', 'Please describe your request in at least 10 characters.'); }

  const requests = getRequests();
  requests.push({
    id: uid(), userId: currentUser.id, userName: currentUser.name,
    title: title, type: type, details: details,
    status: 'Pending', date: new Date().toLocaleDateString()
  });
  save(KEYS.requests, requests);

  $('request-form').reset();
  setError('request-error', '');
  renderRequests();
  toast('Request submitted! Status: Pending.');
});

$('requests-list').addEventListener('change', function (e) {
  if (!e.target.classList.contains('status-select')) { return; }
  if (!currentUser || currentUser.role !== 'admin') { return; }

  const requests = getRequests();
  const q = requests.find(function (x) { return x.id === e.target.dataset.id; });
  if (!q) { return; }
  q.status = e.target.value;
  save(KEYS.requests, requests);
  toast('Status updated to ' + q.status + '.');
});

/* ---------- 12. DASHBOARD ---------- */
function statCard(icon, number, label) {
  return '<div class="stat-card"><div class="stat-icon">' + icon + '</div>' +
    '<div class="stat-num">' + number + '</div><div class="stat-label">' + label + '</div></div>';
}

function countStatus(list, status) {
  return list.filter(function (q) { return q.status === status; }).length;
}

function recentRequestsTable(list, showCustomer) {
  if (list.length === 0) { return '<p class="empty">No requests yet.</p>'; }
  let html = '<div class="table-wrap"><table><thead><tr><th>Title</th>' +
    (showCustomer ? '<th>Customer</th>' : '') + '<th>Date</th><th>Status</th></tr></thead><tbody>';
  list.slice().reverse().slice(0, 5).forEach(function (q) {
    html += '<tr><td>' + esc(q.title) + '</td>' + (showCustomer ? '<td>' + esc(q.userName) + '</td>' : '') +
      '<td>' + esc(q.date) + '</td><td><span class="status ' + q.status + '">' + q.status + '</span></td></tr>';
  });
  return html + '</tbody></table></div>';
}

function renderDashboard() {
  if (!currentUser) { return; }
  const isAdmin = currentUser.role === 'admin';
  const recipes = getRecipes();
  const allRequests = getRequests();

  if (isAdmin) {
    $('dash-title').textContent = 'Admin Dashboard';
    $('dash-subtitle').textContent = 'Overview of recipes, users and customer requests.';
    $('stats-grid').innerHTML =
      statCard('🍲', recipes.length, 'Total Recipes') +
      statCard('👥', getUsers().length, 'Registered Users') +
      statCard('📨', allRequests.length, 'Total Requests') +
      statCard('⏳', countStatus(allRequests, 'Pending'), 'Pending Requests') +
      statCard('✅', countStatus(allRequests, 'Approved'), 'Approved Requests') +
      statCard('🎉', countStatus(allRequests, 'Completed'), 'Completed Requests');
    $('dash-extra').innerHTML =
      '<h3>Recent Requests</h3>' + recentRequestsTable(allRequests, true) +
      '<div style="margin-top:14px;display:flex;gap:10px;flex-wrap:wrap">' +
      '<button type="button" class="btn btn-primary" data-goto="requests">Manage Requests</button>' +
      '<button type="button" class="btn btn-outline" data-goto="recipes">Manage Recipes</button>' +
      '<button type="button" class="btn btn-outline" data-goto="reports">View Reports</button></div>';
  } else {
    const mine = allRequests.filter(function (q) { return q.userId === currentUser.id; });
    $('dash-title').textContent = 'Welcome, ' + currentUser.name + '!';
    $('dash-subtitle').textContent = 'Browse recipes, plan your week and track your requests.';
    $('stats-grid').innerHTML =
      statCard('🍲', recipes.length, 'Recipes Available') +
      statCard('📅', countPlannedMeals(getMyPlan()), 'Meals Planned This Week') +
      statCard('📨', mine.length, 'My Requests') +
      statCard('⏳', countStatus(mine, 'Pending'), 'Pending') +
      statCard('✅', countStatus(mine, 'Approved'), 'Approved') +
      statCard('🎉', countStatus(mine, 'Completed'), 'Completed');
    $('dash-extra').innerHTML =
      '<h3>My Recent Requests</h3>' + recentRequestsTable(mine, false) +
      '<div style="margin-top:14px;display:flex;gap:10px;flex-wrap:wrap">' +
      '<button type="button" class="btn btn-primary" data-goto="recipes">Browse Recipes</button>' +
      '<button type="button" class="btn btn-outline" data-goto="planner">Open Meal Planner</button>' +
      '<button type="button" class="btn btn-outline" data-goto="requests">New Request</button></div>';
  }
}

$('dash-extra').addEventListener('click', function (e) {
  const btn = e.target.closest('button[data-goto]');
  if (btn) { showView(btn.dataset.goto); }
});

/* ---------- 13. REPORTS (admin only) ---------- */
function barRow(label, count, max) {
  const pct = max ? Math.round((count / max) * 100) : 0;
  return '<div class="report-row"><span>' + esc(label) + '</span>' +
    '<div class="report-bar-bg"><div class="report-bar" style="width:' + pct + '%"></div></div>' +
    '<span>' + count + '</span></div>';
}

function barSection(title, labels, counts) {
  const max = Math.max.apply(null, counts.concat([1]));
  let html = '<div class="panel"><h3>' + title + '</h3>';
  labels.forEach(function (label, i) { html += barRow(label, counts[i], max); });
  return html + '</div>';
}

function renderReports() {
  if (!currentUser || currentUser.role !== 'admin') { return; }
  const recipes = getRecipes();
  const requests = getRequests();
  const users = getUsers();
  const plans = getPlans();

  const catCounts = ['Breakfast', 'Lunch', 'Dinner', 'Snacks'].map(function (c) {
    return recipes.filter(function (r) { return r.category === c; }).length;
  });
  const diffCounts = ['Easy', 'Medium', 'Hard'].map(function (d) {
    return recipes.filter(function (r) { return r.difficulty === d; }).length;
  });
  const statusCounts = STATUSES.map(function (s) { return countStatus(requests, s); });

  /* most planned recipes */
  const usage = {};
  Object.keys(plans).forEach(function (userId) {
    DAYS.forEach(function (day) {
      MEALS.forEach(function (meal) {
        const rid = plans[userId][day] ? plans[userId][day][meal] : null;
        if (rid) { usage[rid] = (usage[rid] || 0) + 1; }
      });
    });
  });
  const top = Object.keys(usage).map(function (rid) {
    const r = recipes.find(function (x) { return x.id === rid; });
    return r ? { name: r.name, count: usage[rid] } : null;
  }).filter(Boolean).sort(function (a, b) { return b.count - a.count; }).slice(0, 5);

  let topHtml = '<div class="panel"><h3>Most Planned Recipes</h3>';
  if (top.length === 0) {
    topHtml += '<p class="muted">No meals have been planned yet.</p>';
  } else {
    const topMax = top[0].count;
    top.forEach(function (t) { topHtml += barRow(t.name, t.count, topMax); });
  }
  topHtml += '</div>';

  $('report-content').innerHTML =
    '<p class="muted">Report generated on ' + new Date().toLocaleString() + '</p>' +
    '<div class="stats-grid">' +
      statCard('🍲', recipes.length, 'Recipes') +
      statCard('👥', users.length, 'Users') +
      statCard('📨', requests.length, 'Requests') +
      statCard('📅', Object.keys(plans).length, 'Users With Meal Plans') +
    '</div>' +
    barSection('Requests by Status', STATUSES, statusCounts) +
    barSection('Recipes by Category', ['Breakfast', 'Lunch', 'Dinner', 'Snacks'], catCounts) +
    barSection('Recipes by Difficulty', ['Easy', 'Medium', 'Hard'], diffCounts) +
    topHtml;
}

$('print-report-btn').addEventListener('click', function () { window.print(); });

/* ===== END OF script.js ===== */