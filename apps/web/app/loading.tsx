export default function Loading() {
  return (
    <div className="min-h-screen bg-bg-primary text-text-primary" aria-busy="true" aria-label="Loading page">
      {/* Navbar skeleton */}
      <div className="h-20 border-b border-border/60 bg-bg-primary/90">
        <div className="max-w-[1440px] mx-auto h-full px-5 sm:px-7 md:px-10 lg:px-12 xl:px-16 flex items-center justify-between">
          <div className="skeleton h-6 w-36 rounded-md" />
          <div className="hidden md:flex items-center gap-6">
            <div className="skeleton h-4 w-12 rounded-md" />
            <div className="skeleton h-4 w-12 rounded-md" />
            <div className="skeleton h-4 w-16 rounded-md" />
            <div className="skeleton h-4 w-14 rounded-md" />
          </div>
          <div className="skeleton h-9 w-24 rounded-full" />
        </div>
      </div>

      {/* Hero skeleton */}
      <div className="max-w-[1440px] mx-auto px-5 sm:px-7 md:px-10 lg:px-12 xl:px-16 py-20 sm:py-28 space-y-6">
        <div className="skeleton h-4 w-56 rounded-full" />
        <div className="space-y-3">
          <div className="skeleton h-16 sm:h-20 w-72 sm:w-96 rounded-xl" />
          <div className="skeleton h-16 sm:h-20 w-64 sm:w-80 rounded-xl" />
        </div>
        <div className="skeleton h-6 w-full max-w-lg rounded-md" />
        <div className="flex items-center gap-4 pt-2">
          <div className="skeleton h-12 w-40 rounded-full" />
          <div className="skeleton h-12 w-44 rounded-full" />
        </div>
        <div className="pt-8 flex items-center gap-10">
          <div className="space-y-2">
            <div className="skeleton h-8 w-16 rounded-md" />
            <div className="skeleton h-3 w-24 rounded-md" />
          </div>
          <div className="space-y-2">
            <div className="skeleton h-8 w-16 rounded-md" />
            <div className="skeleton h-3 w-24 rounded-md" />
          </div>
        </div>
      </div>
    </div>
  )
}
