"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { getStoreDetails } from "@/lib/api/global.service";

export default function StoreDetailsPage() {
  const { slug } = useParams();
  const [store, setStore] = useState(null);

  useEffect(() => {
    if (!slug) return;
    getStoreDetails(slug).then((data) => {
      setStore(data?.store || null);
    });
  }, [slug]);

  if (!store) {
    return (
      <div className="container py-5">
        <div className="text-center py-5">Loading...</div>
      </div>
    );
  }

return (
    <div className="container py-4">
        <div className="row g-4 align-items-start">
            {/* Store Info and Banner */}
            <div className="col-12 col-lg-7">
                <h5 className="fw-bold mb-2">{store.store_name}</h5>
                <div className="mb-2 text-muted d-flex align-items-center gap-2">
                    <i className="fa-solid fa-location-dot"></i>
                    <span>{store.address}</span>
                </div>
                <div className="mb-2 text-muted d-flex align-items-center gap-2">
                    <i className="fa-solid fa-phone"></i>
                    <span>{store.contact_number}</span>
                </div>
            </div>
            <div className="col-12 col-lg-5">
                <img
                    src={store.full_url?.path || "/placeholder/image.jpg"}
                    alt={store.store_name}
                    className="img-fluid rounded shadow-sm w-100"
                    style={{ objectFit: "cover", maxHeight: 180 }}
                />
            </div>
        </div>

        {/* Map */}
        <div className="row mt-4">
            <div className="col-12">
                <div className="rounded overflow-hidden shadow-sm" style={{ minHeight: 300 }}>
                    {store.map_embeded ? (
                        <div 
                            dangerouslySetInnerHTML={{ 
                                __html: store.map_embeded.replace(
                                    /<iframe/,
                                    '<iframe style="width:100%; height:340px; border:0;"'
                                ) 
                            }} 
                        />
                    ) : (
                        <div className="d-flex align-items-center justify-content-center bg-light" style={{ height: 340 }}>
                            No map available
                        </div>
                    )}
                </div>
            </div>
        </div>
    </div>
);
}
