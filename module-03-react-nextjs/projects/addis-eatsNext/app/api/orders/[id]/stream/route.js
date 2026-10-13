import { getSession } from '@/lib/auth';
import { getOrderById } from '@/lib/db/orders';

export const dynamic = 'force-dynamic';

export async function GET(request, { params }) {
  const session = await getSession();
  if (!session || session.role !== 'customer') {
    return Response.json({ error: 'Sign in required.' }, { status: 401 });
  }

  const { id } = await params;
  if (typeof id !== 'string' || !id.trim() || id.length > 50) {
    return Response.json({ error: 'Order not found.' }, { status: 404 });
  }

  const order = await getOrderById(id);
  if (!order || String(order.userId) !== session.id) {
    return Response.json({ error: 'Order not found.' }, { status: 404 });
  }

  const encoder = new TextEncoder();
  let interval;
  const stream = new ReadableStream({
    start(controller) {
      let closed = false;
      const send = async () => {
        if (closed || request.signal.aborted) return;
        try {
          const latestOrder = await getOrderById(id);
          if (!latestOrder || String(latestOrder.userId) !== session.id) {
            controller.enqueue(encoder.encode('event: error\ndata: {}\n\n'));
            closed = true;
            clearInterval(interval);
            controller.close();
            return;
          }
          controller.enqueue(encoder.encode(`data: ${JSON.stringify({ status: latestOrder.status })}\n\n`));
          if (['DELIVERED', 'CANCELLED'].includes(latestOrder.status)) {
            closed = true;
            clearInterval(interval);
            controller.close();
          }
        } catch {
          if (!closed) {
            closed = true;
            clearInterval(interval);
            controller.error(new Error('Order status stream failed.'));
          }
        }
      };

      request.signal.addEventListener('abort', () => {
        closed = true;
        clearInterval(interval);
        try { controller.close(); } catch {}
      }, { once: true });
      void send();
      interval = setInterval(() => void send(), 5000);
    },
    cancel() {
      clearInterval(interval);
    },
  });

  return new Response(stream, {
    headers: {
      'Content-Type': 'text/event-stream; charset=utf-8',
      'Cache-Control': 'private, no-cache, no-transform',
      Connection: 'keep-alive',
      'X-Accel-Buffering': 'no',
    },
  });
}

