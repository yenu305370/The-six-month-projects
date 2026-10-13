import ToastProvider from '@/components/ui/ToastProvider';

export default function PublicLayout({ children }) {
  return <ToastProvider>{children}</ToastProvider>;
}
