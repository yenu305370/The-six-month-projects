const loginButton = document.querySelector('#login');
const connectButton = document.querySelector('#connect');
const updateButton = document.querySelector('#update');
const identity = document.querySelector('#identity');
const output = document.querySelector('#output');
let accessToken;
let socket;

function log(message) {
  output.textContent += `${new Date().toLocaleTimeString()} ${message}\n`;
}

loginButton.addEventListener('click', async () => {
  const email = document.querySelector('[name="email"]').value;
  const password = document.querySelector('[name="password"]').value;
  const response = await fetch('/api/v1/auth/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password }),
  });
  const body = await response.json();
  if (!response.ok) {
    log(`Login failed (${response.status}): ${body.message}`);
    return;
  }

  accessToken = body.accessToken;
  const meResponse = await fetch('/api/v1/auth/me', {
    headers: { Authorization: `Bearer ${accessToken}` },
  });
  const user = await meResponse.json();
  if (!meResponse.ok || !user.roles?.includes('restaurant')) {
    accessToken = undefined;
    log('A restaurant account is required to join a restaurant room.');
    return;
  }

  identity.textContent = `Signed in: ${user.email} · restaurant ${user.restaurantId}`;
  connectButton.disabled = false;
  log('Signed in. Connect to join this restaurant’s room.');
});

connectButton.addEventListener('click', () => {
  if (!accessToken) return;
  socket?.close();
  socket = io('/orders', { auth: { token: accessToken } });
  socket.on('connect', () => log('Socket connected.'));
  socket.on('connect_error', (error) => log(`Socket error: ${error.message}`));
  socket.on('restaurant:ready', ({ restaurantId }) => {
    updateButton.disabled = true;
    log(`Joined restaurant ${restaurantId} room.`);
    updateButton.disabled = false;
  });
  socket.on('dish.updated', (event) =>
    log(`dish.updated received: ${JSON.stringify(event)}`),
  );
  socket.on('disconnect', (reason) => log(`Socket disconnected: ${reason}`));
});

updateButton.addEventListener('click', async () => {
  if (!accessToken) return;
  const dishId = document.querySelector('[name="dishId"]').value;
  const name = document.querySelector('[name="name"]').value;
  const response = await fetch(`/api/v1/dishes/${encodeURIComponent(dishId)}`, {
    method: 'PATCH',
    headers: {
      Authorization: `Bearer ${accessToken}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ name }),
  });
  const body = await response.json();
  log(
    response.ok
      ? `Dish updated: ${JSON.stringify(body)}`
      : `Dish update refused (${response.status}): ${body.message}`,
  );
});
