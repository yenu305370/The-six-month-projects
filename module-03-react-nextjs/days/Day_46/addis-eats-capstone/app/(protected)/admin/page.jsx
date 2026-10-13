import DashboardPage from '../dashboard/page';

export { metadata } from '../dashboard/page';

export default function AdminPage(props) {
  return <DashboardPage {...props} sectionLabel="Admin" />;
}
