'use client';

export function EmployeeFooter() {
  return (
    <footer className="bg-white border-t border-gray-200 mt-auto">
      <div className="px-4 sm:px-6 lg:px-8 py-4">
        <div className="flex justify-center items-center text-sm text-gray-600">
          <p>&copy; {new Date().getFullYear()} First Try. All rights reserved.</p>
        </div>
      </div>
    </footer>
  );
}
