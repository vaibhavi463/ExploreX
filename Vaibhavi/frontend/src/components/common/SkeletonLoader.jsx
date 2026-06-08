// Skeleton loader components for various UI patterns

export const BlogCardSkeleton = () => (
  <div className="card overflow-hidden">
    <div className="skeleton w-full h-52" />
    <div className="p-5 space-y-3">
      <div className="flex gap-2">
        <div className="skeleton h-5 w-20 rounded-full" />
        <div className="skeleton h-5 w-16 rounded-full" />
      </div>
      <div className="skeleton h-6 w-full" />
      <div className="skeleton h-4 w-4/5" />
      <div className="skeleton h-4 w-3/5" />
      <div className="flex items-center gap-3 pt-2">
        <div className="skeleton w-8 h-8 rounded-full" />
        <div className="skeleton h-4 w-28" />
        <div className="skeleton h-4 w-20 ml-auto" />
      </div>
    </div>
  </div>
);

export const BlogGridSkeleton = ({ count = 6 }) => (
  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
    {Array.from({ length: count }).map((_, i) => (
      <BlogCardSkeleton key={i} />
    ))}
  </div>
);

export const SingleBlogSkeleton = () => (
  <div className="max-w-4xl mx-auto">
    <div className="skeleton w-full h-80 md:h-[500px] rounded-3xl mb-8" />
    <div className="space-y-4 px-4">
      <div className="skeleton h-5 w-24 rounded-full" />
      <div className="skeleton h-10 w-full" />
      <div className="skeleton h-10 w-4/5" />
      <div className="flex items-center gap-4 py-4">
        <div className="skeleton w-12 h-12 rounded-full" />
        <div className="space-y-2">
          <div className="skeleton h-4 w-32" />
          <div className="skeleton h-3 w-24" />
        </div>
      </div>
      {Array.from({ length: 6 }).map((_, i) => (
        <div key={i} className="skeleton h-4 w-full" />
      ))}
    </div>
  </div>
);

export const DestinationCardSkeleton = () => (
  <div className="card overflow-hidden">
    <div className="skeleton w-full h-48" />
    <div className="p-4 space-y-2">
      <div className="skeleton h-5 w-32" />
      <div className="skeleton h-4 w-20" />
      <div className="skeleton h-4 w-full" />
      <div className="skeleton h-4 w-3/4" />
    </div>
  </div>
);

export const ProfileSkeleton = () => (
  <div className="space-y-6">
    <div className="flex items-center gap-6">
      <div className="skeleton w-24 h-24 rounded-full" />
      <div className="space-y-3">
        <div className="skeleton h-6 w-48" />
        <div className="skeleton h-4 w-32" />
        <div className="skeleton h-4 w-56" />
      </div>
    </div>
  </div>
);

export const LoadingSpinner = ({ size = 'md', color = 'primary' }) => {
  const sizeMap = { sm: 'w-5 h-5', md: 'w-8 h-8', lg: 'w-12 h-12' };
  return (
    <div className="flex items-center justify-center">
      <div
        className={`${sizeMap[size]} border-3 border-current border-t-transparent rounded-full animate-spin`}
        style={{
          color: color === 'primary' ? 'var(--primary)' : color === 'white' ? 'white' : color,
          borderWidth: '3px',
        }}
      />
    </div>
  );
};

export const PageLoader = () => (
  <div className="fixed inset-0 flex items-center justify-center z-50"
    style={{ background: 'var(--g-brand)' }}>
    <div className="text-center text-white">
      <div className="w-16 h-16 border-4 border-white/30 border-t-white rounded-full animate-spin mx-auto mb-4" />
      <p className="text-lg font-semibold opacity-90">Loading ExploreX...</p>
    </div>
  </div>
);
