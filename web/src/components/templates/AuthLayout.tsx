import { Outlet } from 'react-router-dom';

export function AuthLayout() {
  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          {/* <span className="text-5xl">⚡</span> */}
          <h1 className="text-2xl font-bold text-text-primary mt-3">DoubleChief</h1>
          <p className="text-text-muted text-sm mt-1">Meeting transcription & AI action items</p>
        </div>
        <div className="card p-8">
          <Outlet />
        </div>
      </div>
    </div>
  );
}
