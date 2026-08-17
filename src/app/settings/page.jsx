export const metadata = {
  title: "ABHRITI | Settings",
  description: "Customize your ABHRITI experience.",
};

export default function SettingsPage() {
  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-4xl font-bold tracking-tight text-void-text md:text-5xl">Settings</h1>
        <p className="mt-3 text-lg text-void-muted">Customize your ABHRITI experience.</p>
      </div>

      <div className="max-w-2xl space-y-6">
        {/* Audio Settings */}
        <div className="rounded-2xl border border-white/10 bg-void-surface/40 p-6 backdrop-blur-sm">
          <h2 className="text-lg font-semibold text-void-text">Audio</h2>
          <div className="mt-4 space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-sm text-void-muted">Quality</span>
              <select className="rounded-lg border border-white/10 bg-void-surface px-3 py-2 text-sm text-void-text">
                <option>Auto</option>
                <option>High</option>
                <option>Medium</option>
                <option>Low</option>
              </select>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm text-void-muted">Normalize Audio</span>
              <input type="checkbox" className="rounded" />
            </div>
          </div>
        </div>

        {/* Display Settings */}
        <div className="rounded-2xl border border-white/10 bg-void-surface/40 p-6 backdrop-blur-sm">
          <h2 className="text-lg font-semibold text-void-text">Display</h2>
          <div className="mt-4 space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-sm text-void-muted">Theme</span>
              <select className="rounded-lg border border-white/10 bg-void-surface px-3 py-2 text-sm text-void-text">
                <option>Dark (Default)</option>
              </select>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm text-void-muted">Show Animations</span>
              <input type="checkbox" defaultChecked className="rounded" />
            </div>
          </div>
        </div>

        {/* About */}
        <div className="rounded-2xl border border-white/10 bg-void-surface/40 p-6 backdrop-blur-sm">
          <h2 className="text-lg font-semibold text-void-text">About</h2>
          <div className="mt-4 space-y-2 text-sm text-void-muted">
            <p>ABHRITI v0.1.0</p>
            <p>A dark, immersive music and poetry experience.</p>
            <p className="mt-4">© 2026. All rights reserved.</p>
          </div>
        </div>
      </div>
    </div>
  );
}
