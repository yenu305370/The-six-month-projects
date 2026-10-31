'use client';

import { useEffect, useRef, useState } from 'react';
import { Bell, Check, MessageSquareText } from 'lucide-react';
import { useSession, useToast } from './Providers';
import { useDb } from '@/lib/hooks';
import { getBookings } from '@/lib/db';

export default function NotificationCenter() {
  const [open, setOpen] = useState(false);
  const [smsEnabled, setSmsEnabled] = useState(false);
  const [browserEnabled, setBrowserEnabled] = useState(false);
  const rootRef = useRef(null);
  const { user } = useSession();
  const toast = useToast();
  const { ready, data: bookings = [] } = useDb(() => getBookings(), []);

  useEffect(() => {
    setSmsEnabled(localStorage.getItem('sheggar-sms-notifications') === 'enabled');
    const browserPref = localStorage.getItem('sheggar-browser-notifications');
    setBrowserEnabled(
      typeof Notification !== 'undefined' &&
      Notification.permission === 'granted' &&
      browserPref !== 'disabled'
    );
  }, []);

  useEffect(() => {
    const closeOutside = (event) => {
      if (!rootRef.current?.contains(event.target)) setOpen(false);
    };
    document.addEventListener('pointerdown', closeOutside);
    return () => document.removeEventListener('pointerdown', closeOutside);
  }, []);

  const userBookings = ready && user
    ? bookings.filter((booking) => booking.renterId === user.id || booking.ownerId === user.id)
    : [];
  const notifications = userBookings
    .filter((booking) => ['requested', 'confirmed', 'completed', 'reviewed', 'declined', 'cancelled'].includes(booking.status))
    .slice(-5)
    .reverse()
    .map((booking) => ({
      id: booking.id,
      title: `Booking ${booking.status.replace('_', ' ')}`,
      message: `Trip ${booking.id.replace('bk_', '#')} was updated.`,
    }));
  const visibleNotifications = notifications.length
    ? notifications
    : [{ id: 'welcome', title: 'Welcome to Sheggar Wheels', message: 'New booking and trip updates will appear here.' }];
  let browserStatus = 'Enable permissions';
  if (browserEnabled) browserStatus = 'Enabled';
  else if (typeof Notification !== 'undefined' && Notification.permission === 'granted') browserStatus = 'Paused';

  const toggleSms = () => {
    const next = !smsEnabled;
    setSmsEnabled(next);
    localStorage.setItem('sheggar-sms-notifications', next ? 'enabled' : 'disabled');
    toast(next ? 'SMS notifications enabled for this account.' : 'SMS notifications disabled.');
  };

  const toggleBrowserNotifications = async () => {
    if (typeof Notification === 'undefined') {
      toast('Browser notifications are not supported here.', 'error');
      return;
    }
    if (Notification.permission === 'granted') {
      const next = !browserEnabled;
      setBrowserEnabled(next);
      localStorage.setItem('sheggar-browser-notifications', next ? 'enabled' : 'disabled');
      toast(next ? 'Browser notifications enabled.' : 'Browser notifications paused.', next ? 'ok' : 'info');
      return;
    }
    const permission = await Notification.requestPermission();
    const enabled = permission === 'granted';
    setBrowserEnabled(enabled);
    localStorage.setItem('sheggar-browser-notifications', enabled ? 'enabled' : 'disabled');
    toast(enabled ? 'Browser notifications enabled.' : 'Browser notification permission was not granted.', enabled ? 'ok' : 'error');
  };

  return (
    <div className="notification-center" ref={rootRef}>
      <button type="button" className="notification-button" onClick={() => setOpen((value) => !value)} aria-label="Notifications" aria-expanded={open}>
        <Bell aria-hidden="true" />
        <span className="notification-count">{visibleNotifications.length}</span>
      </button>
      {open && (
        <div className="notification-panel">
          <div className="notification-panel-header"><strong>Notifications</strong><span>{visibleNotifications.length} update{visibleNotifications.length === 1 ? '' : 's'}</span></div>
          <div className="notification-list">
            {visibleNotifications.map((notification) => (
              <div className="notification-item" key={notification.id}>
                <span className="notification-dot"><Check aria-hidden="true" /></span>
                <div><strong>{notification.title}</strong><p>{notification.message}</p></div>
              </div>
            ))}
          </div>
          <div className="notification-settings">
            <button type="button" className={`notification-setting ${smsEnabled ? 'active' : ''}`} onClick={toggleSms}>
              <MessageSquareText aria-hidden="true" />
              <span><strong>SMS updates</strong><small>{smsEnabled ? 'Enabled' : 'Disabled'}</small></span>
            </button>
            <button type="button" className={`notification-setting ${browserEnabled ? 'active' : ''}`} onClick={toggleBrowserNotifications}>
              <Bell aria-hidden="true" />
              <span><strong>Browser alerts</strong><small>{browserStatus}</small></span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
