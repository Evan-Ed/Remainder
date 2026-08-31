export default function Loading() {
  return (
    <div className="min-h-[50vh] flex items-center justify-center">
      <div className="space-y-3 text-center">
        <div className="flex justify-center gap-1.5">
          <span className="w-2 h-2 bg-ember-500 rounded-full animate-pulse" />
          <span
            className="w-2 h-2 bg-ember-500 rounded-full animate-pulse"
            style={{ animationDelay: '0.2s' }}
          />
          <span
            className="w-2 h-2 bg-ember-500 rounded-full animate-pulse"
            style={{ animationDelay: '0.4s' }}
          />
        </div>
        <p className="text-caption">加载中</p>
      </div>
    </div>
  );
}