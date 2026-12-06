import { Outlet } from 'react-router-dom';
import CompareFloatingBar from '../common/CompareFloatingBar.jsx';
import ToastBanner from '../common/ToastBanner.jsx';
import GuestFooter from './GuestFooter.jsx';
import GuestNavbar from './GuestNavbar.jsx';

export default function GuestLayout() {
  return (
    <div className="flex min-h-screen flex-col bg-slate-50">
      <GuestNavbar />
      <ToastBanner />
      <main className="flex-1">
        <Outlet />
      </main>
      <CompareFloatingBar />
      <GuestFooter />
    </div>
  );
}
