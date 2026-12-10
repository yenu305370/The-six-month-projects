for (const pane of document.querySelectorAll('[data-pane]')) {
  const tokenInput = pane.querySelector('[name="token"]');
  const orderInput = pane.querySelector('[name="orderId"]');
  const button = pane.querySelector('button');
  const patchButton = pane.querySelector('.patch');
  const statusInput = pane.querySelector('[name="status"]');
  const state = pane.querySelector('.state');
  const output = pane.querySelector('.output');
  let socket;

  const show = (value) => {
    output.textContent = `${new Date().toLocaleTimeString()} ${JSON.stringify(value)}`;
  };

  const fetchOrder = async (token, orderId) => {
    const response = await fetch(`/api/v1/orders/${encodeURIComponent(orderId)}`, {
      headers: { authorization: `Bearer ${token}` },
    });
    const body = await response.json();
    if (!response.ok) throw new Error(body.message ?? `HTTP ${response.status}`);
    show({ fetched: true, orderId: body.id, status: body.status });
  };

  const watch = (token, orderId) => {
    socket.emit('watchOrder', { orderId }, (ack) => {
      if (ack?.watching) fetchOrder(token, orderId).catch((error) => show(error.message));
    });
  };

  button.addEventListener('click', () => {
    socket?.disconnect();
    const token = tokenInput.value.trim();
    const orderId = orderInput.value.trim();
    state.textContent = 'Connecting…';
    socket = io('/orders', { auth: { token }, reconnection: true });

    socket.on('connect', () => {
      state.textContent = `Connected (${socket.id}); rejoining order ${orderId}`;
      watch(token, orderId);
    });
    socket.on('disconnect', (reason) => {
      state.textContent = `Disconnected: ${reason}`;
    });
    socket.on('connect_error', (error) => show(`Connection rejected: ${error.message}`));
    socket.on('exception', (error) => show(error.message ?? error));
    socket.on('order.status.changed', (event) => {
      show({ liveUpdate: true, ...event });
    });
  });

  patchButton.addEventListener('click', async () => {
    try {
      const response = await fetch(
        `/api/v1/orders/${encodeURIComponent(orderInput.value.trim())}`,
        {
          method: 'PATCH',
          headers: {
            authorization: `Bearer ${tokenInput.value.trim()}`,
            'content-type': 'application/json',
          },
          body: JSON.stringify({ status: statusInput.value }),
        },
      );
      const body = await response.json();
      if (!response.ok) throw new Error(body.message ?? `HTTP ${response.status}`);
      show({ patched: true, orderId: body.id, status: body.status });
    } catch (error) {
      show(error.message);
    }
  });
}
