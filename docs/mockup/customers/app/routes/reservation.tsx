import { Outlet } from "@remix-run/react";

export default function ReservationLayout() {
  return (
    <div className="container mx-auto">
      <Outlet />
    </div>
  );
} 