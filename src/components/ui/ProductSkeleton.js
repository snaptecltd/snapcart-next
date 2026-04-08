// components/ui/ProductSkeleton.js
export default function ProductSkeleton() {
  return (
    <div className="container py-4">
      <div className="row g-4">
        {/* Image Gallery Skeleton */}
        <div className="col-12 col-lg-6">
          <div className="bg-white rounded-4 p-3 shadow-sm border">
            <div className="position-relative" style={{ width: "100%", aspectRatio: "1/1" }}>
              <div className="w-100 h-100 bg-secondary rounded-3 animate-pulse"></div>
            </div>
            <div className="d-flex gap-2 mt-3 justify-content-center">
              {[1, 2, 3, 4].map((i) => (
                <div key={i} className="border rounded-3 p-1" style={{ width: 60, height: 60 }}>
                  <div className="w-100 h-100 bg-secondary rounded-2 animate-pulse"></div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Product Info Skeleton */}
        <div className="col-12 col-lg-6">
          <div className="bg-white rounded-4 p-4 shadow-sm border">
            <div className="h-4 bg-secondary rounded animate-pulse mb-3" style={{ width: "60%" }}></div>
            <div className="h-3 bg-secondary rounded animate-pulse mb-2" style={{ width: "40%" }}></div>
            <div className="h-2 bg-secondary rounded animate-pulse mb-4" style={{ width: "30%" }}></div>
            <div className="space-y-2">
              <div className="h-2 bg-secondary rounded animate-pulse"></div>
              <div className="h-2 bg-secondary rounded animate-pulse" style={{ width: "90%" }}></div>
              <div className="h-2 bg-secondary rounded animate-pulse" style={{ width: "80%" }}></div>
            </div>
          </div>
        </div>
      </div>

      <style>{`
        @keyframes pulse {
          0%, 100% { opacity: 1; }
          50% { opacity: 0.5; }
        }
        .animate-pulse {
          animation: pulse 2s cubic-bezier(0.4, 0, 0.6, 1) infinite;
        }
      `}</style>
    </div>
  );
}