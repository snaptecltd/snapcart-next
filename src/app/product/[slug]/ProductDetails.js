"use client";
import React, { useEffect, useState, useRef } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import { getProductDetails, getRelatedProducts, addToCart, checkRestockRequest, requestProductRestock, getEmiBanks } from "@/lib/api/global.service";
import { toast } from "react-toastify";
import Breadcrumb from "@/components/html/Breadcrumb";
import ProductCardType2 from "@/components/product/ProductCardType2";
import ProductCard from "@/components/product/ProductCard";
import { useGlobalConfig } from "@/context/GlobalConfigContext";

function moneyBDT(value) {
  const n = Number(value || 0);
  return `৳ ${n.toLocaleString("en-BD")}`;
}

function parseFaqs(faqs) {
  if (!faqs) return [];
  try {
    if (typeof faqs === "string") faqs = JSON.parse(faqs);
    if (Array.isArray(faqs)) return faqs;
    // Laravel style: {en: "[]", bd: "[]"}
    const lang = typeof window !== "undefined" ? (navigator.language?.slice(0,2) || "en") : "en";
    let arr = [];
    if (faqs[lang]) arr = JSON.parse(faqs[lang]);
    else if (faqs.en) arr = JSON.parse(faqs.en);
    return arr;
  } catch {
    return [];
  }
}

// Helper function to normalize strings (lowercase and remove spaces)
const normalizeString = (str) => {
  return String(str || "").toLowerCase().replace(/\s+/g, '');
};

export default function ProductDetails() {
  const { slug } = useParams();
  const router = useRouter();
  const [product, setProduct] = useState(null);
  const [mainImg, setMainImg] = useState("");
  const [selectedColor, setSelectedColor] = useState(null);
  const [selectedOptions, setSelectedOptions] = useState({});
  const [selectedVariationData, setSelectedVariationData] = useState(null);
  const [qty, setQty] = useState(1);
  const [zoom, setZoom] = useState(false);
  const [zoomPos, setZoomPos] = useState({ x: 0, y: 0 });
  const [tab, setTab] = useState("spec");
  const [recentlyViewed, setRecentlyViewed] = useState([]);
  const [mounted, setMounted] = useState(false);
  const [relatedProducts, setRelatedProducts] = useState([]);
  const [relatedLoading, setRelatedLoading] = useState(false);
  const [adding, setAdding] = useState(false);
  const [restockStatus, setRestockStatus] = useState(null);
  const [restockLoading, setRestockLoading] = useState(false);
  const [isAuth, setIsAuth] = useState(false);
  const carouselRef = useRef(null);
  const { data: config } = useGlobalConfig();
  const companyWhatsapp = config?.company_whatsapp;
  const is_emi_enabled = config?.is_emi_enabled;
  const whatsappActive = companyWhatsapp?.status === "1";
  const whatsappPhone = (companyWhatsapp?.phone || "").replace(/^\+/, "");

  useEffect(() => { setMounted(true); }, []);

  // Reset product when slug changes
  useEffect(() => {
    if (!slug || !mounted) return;
    setProduct(null);
  }, [slug, mounted]);

  // Helper function to build variation type string from selected options
  const buildVariationType = (options, color) => {
    const parts = [];
    
    // Add color if selected (normalize color name)
    if (color) {
      const colorName = product?.colors?.find(c => 
        normalizeString(c) === normalizeString(color)
      ) || color;
      parts.push(colorName);
    }
    
    // Add other selected options in the correct order
    if (product?.choice_options) {
      product.choice_options.forEach(choice => {
        if (options[choice.name]) {
          parts.push(options[choice.name]);
        }
      });
    }
    
    return parts.join("-");
  };

  // Helper function to find variation based on selected options
  const findVariationFromOptions = (options, color) => {
    if (!product?.variation) return null;
    
    const variationType = buildVariationType(options, color);
    
    // Try to find exact match first
    let variation = product.variation.find(v => v.type === variationType);
    
    // If not found, try normalized comparison
    if (!variation) {
      const normalizedSearchType = normalizeString(variationType);
      variation = product.variation.find(v => 
        normalizeString(v.type) === normalizedSearchType
      );
    }
    
    return variation || null;
  };

  // Function to get default selections from product data
  const getDefaultSelectionsFromData = (productData) => {
    if (!productData?.variation) return { color: null, options: {} };
    
    // Find default variation (is_default = 1)
    const defaultVariation = productData.variation.find(v => Number(v.is_default) === 1) || productData.variation[0];
    
    if (!defaultVariation) return { color: null, options: {} };
    
    console.log("Default variation found:", defaultVariation);
    
    const defaultOptions = {};
    const variationParts = defaultVariation.type.split("-");
    
    console.log("Variation parts:", variationParts);
    
    // First part is always the color
    let defaultColor = null;
    if (productData.colors?.length > 0 && variationParts.length > 0) {
      const colorPart = variationParts[0];
      // Find matching color from colors array (case-insensitive, ignore spaces)
      const matchedColor = productData.colors.find(c => 
        normalizeString(c) === normalizeString(colorPart)
      );
      if (matchedColor) {
        defaultColor = matchedColor;
        console.log("Default color found:", defaultColor);
      }
    }
    
    // Remaining parts are choice options in order
    if (productData.choice_options && variationParts.length > 1) {
      // Skip the first part (color), map remaining to choice options
      productData.choice_options.forEach((choice, index) => {
        const optionIndex = index + 1; // +1 because first part is color
        if (variationParts[optionIndex]) {
          // Check if this option value exists in the choice options list
          const optionExists = choice.options.some(opt => 
            normalizeString(opt) === normalizeString(variationParts[optionIndex])
          );
          if (optionExists) {
            defaultOptions[choice.name] = variationParts[optionIndex];
            console.log(`Default option for ${choice.name}:`, variationParts[optionIndex]);
          }
        }
      });
    }
    
    return { color: defaultColor, options: defaultOptions };
  };

  // Enhanced version that applies consistent border thickness to all elements
  const normalizeTableHtml = (html) => {
    if (!html) return html;
    
    let currentBorderWidth = 1; // Default
    
    // Process the HTML
    return html.replace(/<table\s*([^>]*)>/gi, (match, attributes) => {
      // Extract border attribute value
      const borderMatch = attributes.match(/border=["']?(\d+)["']?/i);
      currentBorderWidth = borderMatch ? parseInt(borderMatch[1]) : 1;
      
      // Build style string with dynamic border width
      let styleStr = `style="border:${currentBorderWidth}px solid #dee2e6!important;border-collapse:collapse!important;width:100%!important;margin-bottom:1rem!important;"`;
      
      // Remove any existing style or border attributes
      const cleanAttributes = attributes
        .replace(/style=["'][^"']*["']/gi, '')
        .replace(/border=["']?\d+["']?/gi, '')
        .trim();
      
      return `<table ${cleanAttributes} ${styleStr} data-border-width="${currentBorderWidth}">`;
    })
    .replace(/<td\s*([^>]*)>/gi, (match, attributes) => {
      // For cells, we need to know the current table's border width
      // This is a simplified approach - you might need a more sophisticated parser for nested tables
      const cleanAttributes = attributes.replace(/style=["'][^"']*["']/gi, '').trim();
      
      // Use CSS variable approach or inherit from parent
      return `<td ${cleanAttributes} style="border:${currentBorderWidth}px solid #dee2e6!important;padding:0.75rem!important;vertical-align:top!important;">`;
    })
    .replace(/<th\s*([^>]*)>/gi, (match, attributes) => {
      const cleanAttributes = attributes.replace(/style=["'][^"']*["']/gi, '').trim();
      return `<th ${cleanAttributes} style="border:${currentBorderWidth}px solid #dee2e6!important;padding:0.75rem!important;vertical-align:top!important;">`;
    })
    .replace(/<tr\s*([^>]*)>/gi, (match, attributes) => {
      const cleanAttributes = attributes.replace(/style=["'][^"']*["']/gi, '').trim();
      return `<tr ${cleanAttributes} style="border:${currentBorderWidth}px solid #dee2e6!important;">`;
    });
  };

  // Main product fetch effect
  useEffect(() => {
    if (!slug || !mounted) return;
    
    setProduct(null); // Clear product to show loading
    
    getProductDetails(slug).then((data) => {
      console.log("Product data received:", data);
      setProduct(data);

      if (data?.images_full_url?.length) setMainImg(data.images_full_url[0].path);
      else if (data?.thumbnail_full_url?.path) setMainImg(data.thumbnail_full_url.path);

      // Hide spec tab if no specification
      const specCount = (data?.specifications || []).filter(s => s?.pivot?.value).length;
      setTab(specCount > 0 ? "spec" : "desc");

      // Set default selections based on is_default variation
      if (data?.variation?.length > 0) {
        const { color, options } = getDefaultSelectionsFromData(data);
        
        console.log("Default selections to apply:", { color, options });
        
        // Set default color
        if (color) {
          setSelectedColor(color);
          
          // Update main image based on selected color
          const colorImage = data.color_images_full_url_for_api?.find(c => 
            normalizeString(c.color) === normalizeString(color)
          );
          if (colorImage?.image_name?.path) {
            setMainImg(colorImage.image_name.path);
          }
        } else if (data.color_images_full_url_for_api?.length > 0) {
          // Fallback: if no default color but colors exist, select first
          setSelectedColor(data.color_images_full_url_for_api[0].color);
        }
        
        // Set default options
        setSelectedOptions(options);
      } else if (data?.color_images_full_url_for_api?.length > 0) {
        // If no variations but colors exist, select first color
        setSelectedColor(data.color_images_full_url_for_api[0].color);
      }

      // Store full product data in localStorage
      if (data?.id) {
        let viewed = [];
        try {
          const stored = localStorage.getItem("snapcart_recently_viewed");
          if (stored) viewed = JSON.parse(stored);
        } catch (e) {
          viewed = [];
        }

        viewed = viewed.filter(p => p.id !== data.id);

        const productData = {
          id: data.id,
          name: data.name,
          slug: data.slug,
          unit_price: data.unit_price,
          discount: data.discount,
          discount_type: data.discount_type,
          thumbnail_full_url: data.thumbnail_full_url,
          variation: data.variation,
          current_stock: data.current_stock,
          images_full_url: data.images_full_url,
          color_images_full_url_for_api: data.color_images_full_url_for_api,
          colors_formatted: data.colors_formatted,
        };

        viewed.unshift(productData);
        viewed = viewed.slice(0, 5);
        localStorage.setItem("snapcart_recently_viewed", JSON.stringify(viewed));
      }
    }).catch(error => {
      console.error("Error fetching product:", error);
    });
  }, [slug, mounted]);

  // Update selectedVariationData when selectedOptions or selectedColor changes
  useEffect(() => {
    if (product) {
      console.log("Selected options changed:", selectedOptions);
      console.log("Selected color changed:", selectedColor);
      const variation = findVariationFromOptions(selectedOptions, selectedColor);
      console.log("Found variation:", variation);
      setSelectedVariationData(variation);
    }
  }, [selectedOptions, selectedColor, product]);

  // Update main image when color changes
  useEffect(() => {
    if (selectedColor && product?.color_images_full_url_for_api) {
      const colorImage = product.color_images_full_url_for_api.find(c => 
        normalizeString(c.color) === normalizeString(selectedColor)
      );
      if (colorImage?.image_name?.path) {
        setMainImg(colorImage.image_name.path);
      }
    }
  }, [selectedColor, product]);

  // Load recently viewed products
  useEffect(() => {
    if (!mounted) return;
    try {
      const stored = localStorage.getItem("snapcart_recently_viewed");
      const viewed = stored ? JSON.parse(stored) : [];
      setRecentlyViewed(viewed);
    } catch (e) {
      setRecentlyViewed([]);
    }
  }, [mounted]);

  // Fetch related products
  useEffect(() => {
    if (!product?.id || !mounted) return;
    setRelatedLoading(true);
    getRelatedProducts(product.id)
      .then((data) => {
        setRelatedProducts(Array.isArray(data) ? data : data?.products || []);
      })
      .catch(() => setRelatedProducts([]))
      .finally(() => setRelatedLoading(false));
  }, [product?.id, mounted]);

  // Carousel navigation
  const handleCarouselScroll = (direction) => {
    if (!carouselRef.current) return;
    const scrollAmount = 300;
    const current = carouselRef.current.scrollLeft;
    const target = direction === "next" ? current + scrollAmount : current - scrollAmount;
    carouselRef.current.scrollTo({ left: target, behavior: "smooth" });
  };

  // Addons State
  const [addons, setAddons] = useState([]);
  const [selectedAddons, setSelectedAddons] = useState([]);

  // Parse Addons when product loads
  useEffect(() => {
    if (!product?.addons) {
      setAddons([]);
      setSelectedAddons([]);
      return;
    }
    let parsed = [];
    try {
      parsed = typeof product.addons === "string" ? JSON.parse(product.addons) : product.addons;
      parsed = parsed.filter(a => Number(a.addons_stock) > 0);
    } catch {
      parsed = [];
    }
    setAddons(parsed);
    setSelectedAddons(parsed.filter(a => Number(a.addons_price) === 0).map(a => a.id));
  }, [product]);

  // Handle Addon Checkbox Change
  const handleAddonCheck = (id) => {
    setSelectedAddons((prev) =>
      prev.includes(id) ? prev.filter((aid) => aid !== id) : [...prev, id]
    );
  };

  // Calculate price with discount
  const calculatePrice = () => {
    if (!product) return { price: 0, oldPrice: null };

    let price = product.unit_price;
    let oldPrice = null;

    // If variation is selected, use variation price and discount
    if (selectedVariationData) {
      price = selectedVariationData.price;
      
      // Apply variation discount if exists
      if (selectedVariationData.discount > 0) {
        if (selectedVariationData.discount_type === "flat") {
          oldPrice = price;
          price = price - selectedVariationData.discount;
        } else if (selectedVariationData.discount_type === "percent") {
          oldPrice = price;
          price = price - Math.round(price * selectedVariationData.discount / 100);
        }
      }
    } else {
      // Apply product-level discount
      if (product.discount_type === "flat" && product.discount > 0) {
        oldPrice = price;
        price = price - product.discount;
      } else if (product.discount_type === "percent" && product.discount > 0) {
        oldPrice = price;
        price = price - Math.round(price * product.discount / 100);
      }
    }

    return { price, oldPrice };
  };

  // Calculate stock based on selected variation
  let stock = 0;
  if (product) {
    if (selectedVariationData) {
      stock = selectedVariationData.qty || 0;
    } else {
      stock = product.current_stock || 0;
    }
  }

  // Add to Cart handler
  const handleAddToCart = async (redirectToCart = false) => {
    if (adding || stock < 1) return;
    setAdding(true);
    try {
      const payload = {
        id: product.id,
        quantity: qty,
      };

      // Add guest_id if not authenticated
      if (!isAuth) {
        const guestId = localStorage.getItem("guest_id");
        if (guestId) payload.guest_id = guestId;
      }

      // Add color if selected (as color name from colors array)
      if (selectedColor && product.colors) {
        payload.color = selectedColor;
      }

      // Add variant (combined variation string)
      if (selectedVariationData) {
        payload.variant = selectedVariationData.type;
      }

      // Add individual choice options (choice_1, choice_2, etc.)
      if (product.choice_options && Object.keys(selectedOptions).length > 0) {
        product.choice_options.forEach((choice) => {
          const optionValue = selectedOptions[choice.name];
          if (optionValue) {
            payload[choice.name] = optionValue;
          }
        });
      }

      // Remove undefined/null fields
      Object.keys(payload).forEach(
        (k) => (payload[k] === undefined || payload[k] === null) && delete payload[k]
      );

      console.log("Add to Cart Payload:", payload);

      await addToCart(payload);

      // Add checked addons
      for (const addon of addons) {
        if (selectedAddons.includes(addon.id)) {
          await addToCart({
            id: addon.id,
            quantity: qty,
            addons_price: Number(addon.addons_price),
            addons_stock: Number(addon.addons_stock),
            addons_parent: product.id,
          });
        }
      }

      toast.success("Added to cart!");
      window.dispatchEvent(new Event("snapcart-auth-change"));
      if (redirectToCart) router.push("/cart");
    } catch (error) {
      console.error("Add to Cart Error:", error);
      toast.error("Failed to add to cart.");
    }
    setAdding(false);
  };

  // Detect auth on mount
  useEffect(() => {
    setIsAuth(typeof window !== "undefined" && !!localStorage.getItem("snapcart_token"));
  }, [mounted]);

  // Check restock status
  useEffect(() => {
    if (!mounted || !product?.id) return;
    if (stock > 0) {
      setRestockStatus(null);
      return;
    }
    if (isAuth) {
      setRestockLoading(true);
      checkRestockRequest(product.id)
        .then((res) => setRestockStatus(res.exists ? "requested" : "not_requested"))
        .catch(() => setRestockStatus("not_requested"))
        .finally(() => setRestockLoading(false));
    } else {
      setRestockStatus(null);
    }
  }, [mounted, product?.id, stock, isAuth]);

  // Restock request handler
  const handleRestockRequest = async () => {
    if (restockLoading || restockStatus === "requested") return;
    setRestockLoading(true);
    try {
      await requestProductRestock(product.id);
      toast.success("Restock request sent!");
      setRestockStatus("requested");
    } catch {
      toast.error("Failed to request restock.");
    }
    setRestockLoading(false);
  };

  // EMI Modal State
  const [emiModalOpen, setEmiModalOpen] = useState(false);
  const [emiBanks, setEmiBanks] = useState([]);
  const [emiLoading, setEmiLoading] = useState(false);
  const [selectedBank, setSelectedBank] = useState(null);
  const [selectedPlan, setSelectedPlan] = useState(null);
  const [emiPrice, setEmiPrice] = useState(0);

  // Fetch EMI banks when modal opens
  useEffect(() => {
    if (!emiModalOpen) return;
    setEmiLoading(true);
    getEmiBanks()
      .then((data) => setEmiBanks(Array.isArray(data) ? data : []))
      .catch(() => setEmiBanks([]))
      .finally(() => setEmiLoading(false));
  }, [emiModalOpen]);

  // Set default price and reset selection when modal opens
  useEffect(() => {
    if (!emiModalOpen || !product) return;
    const { price } = calculatePrice();
    setEmiPrice(price);
    setSelectedBank(null);
    setSelectedPlan(null);
  }, [emiModalOpen, product, selectedVariationData]);

  // Calculate EMI
  const calcEmi = (plan, price) => {
    if (!plan || !price) return { emi: 0, total: 0, effectiveCost: 0 };
    const chargePercent = parseFloat(plan.charge_percent || 0);
    const months = parseInt(plan.tenure_months || 1, 10);
    const totalCost = price + (price * chargePercent / 100);
    const emi = totalCost / months;
    return {
      emi: emi,
      total: totalCost,
      effectiveCost: totalCost - price,
    };
  };

  // Review image preview modal
  const [previewImg, setPreviewImg] = useState(null);
  const handlePreview = (imgList, idx) => {
    setPreviewImg({ list: imgList, idx });
  };
  const closePreview = () => setPreviewImg(null);
  const showPrev = () => setPreviewImg((p) => ({ ...p, idx: (p.idx - 1 + p.list.length) % p.list.length }));
  const showNext = () => setPreviewImg((p) => ({ ...p, idx: (p.idx + 1) % p.list.length }));

  if (!mounted) return null;
  if (!product) {
    return (
      <div className="container py-5 text-center">
        <div className="spinner-border text-primary" />
      </div>
    );
  }

  // Breadcrumbs
  const breadcrumbItems = [
    ...(product.category ? [{
      label: product.category.name,
      href: `/${product.category.slug}`
    }] : []),
    ...(product.sub_category ? [{
      label: product.sub_category.name,
      href: `/${product.category?.slug || ""}/${product.sub_category.slug}`
    }] : []),
    ...(product.sub_sub_category ? [{
      label: product.sub_sub_category.name,
      href: `/${product.category?.slug || ""}/${product.sub_category?.slug || ""}/${product.sub_sub_category.slug}`
    }] : []),
    { label: product.name }
  ];

  // Gallery images based on selected color
  let galleryImages = product.images_full_url || [];
  if (selectedColor && product.color_images_full_url_for_api?.length) {
    const colorImg = product.color_images_full_url_for_api.find(c => 
      normalizeString(c.color) === normalizeString(selectedColor)
    );
    if (colorImg) {
      galleryImages = [
        colorImg.image_name,
        ...product.images_full_url.filter(img => img.key !== colorImg.image_name.key),
      ];
    }
  }

  // Color swatches from colors array
  const colorSwatches = product.colors?.map((colorName) => {
    const colorImage = product.color_images_full_url_for_api?.find(c => 
      normalizeString(c.color) === normalizeString(colorName)
    );
    return {
      name: colorName,
      image: colorImage?.image_name?.path,
      code: colorImage?.color_code,
    };
  }).filter(Boolean);
  
  // Price calculation
  const { price, oldPrice } = calculatePrice();

  // Handle zoom
  const handleMouseMove = (e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    setZoomPos({
      x: ((e.clientX - rect.left) / rect.width) * 100,
      y: ((e.clientY - rect.top) / rect.height) * 100,
    });
  };

  // Specification table
  const specificationRows = (product.specifications || [])
    .filter((s) => s?.pivot?.value)
    .map((s, idx) => (
      <tr key={idx}>
        <td className="fw-semibold">{s.name || "-"}</td>
        <td>{s.pivot.value}</td>
      </tr>
    ));

  const hasSpec = specificationRows.length > 0;

  // FAQ
  const faqs = parseFaqs(product.faqs);

  // Review breakdown helper
  function getRatingBreakdown(reviews) {
    const breakdown = { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 };
    (reviews || []).forEach(r => {
      const rating = Math.round(Number(r.rating));
      if (breakdown[rating] !== undefined) breakdown[rating]++;
    });
    return breakdown;
  }
  const reviews = product.reviews || [];
  const reviewsCount = Number(product.reviews_count) || reviews.length;
  const averageReview = Number(product.average_review) || 0;
  const ratingBreakdown = getRatingBreakdown(reviews);

  return (
    <div className="container py-4">
      {/* Breadcrumb */}
      <div className="row mb-3">
        <div className="col-12">
          <Breadcrumb items={breadcrumbItems} />
        </div>
      </div>

      {/* Product Main Section */}
      <div className="row g-4">
        {/* Left: Image Gallery */}
        <div className="col-12 col-lg-6 p-0">
          <div
            className="bg-white rounded-4 p-3 shadow-sm border"
            style={{
              position: "sticky",
              top: 24,
              height: "fit-content",
              zIndex: 2,
            }}
          >
            <div
              className="position-relative"
              style={{ width: "100%", aspectRatio: "1/1", overflow: "hidden" }}
              onMouseEnter={() => setZoom(true)}
              onMouseLeave={() => setZoom(false)}
              onMouseMove={handleMouseMove}
            >
              <img
                src={mainImg}
                alt={product.name}
                className="w-100 h-100"
                style={{
                  objectFit: "contain",
                  transition: "box-shadow 0.2s",
                  cursor: zoom ? "zoom-in" : "pointer",
                  borderRadius: 12,
                }}
              />
              {/* Zoom lens */}
              {zoom && (
                <div
                  style={{
                    position: "absolute",
                    top: 0,
                    left: 0,
                    width: "100%",
                    height: "100%",
                    pointerEvents: "none",
                    backgroundImage: `url(${mainImg})`,
                    backgroundRepeat: "no-repeat",
                    backgroundPosition: `${zoomPos.x}% ${zoomPos.y}%`,
                    backgroundSize: "200% 200%",
                    borderRadius: 12,
                    zIndex: 2,
                  }}
                />
              )}
            </div>
            {/* Thumbnails */}
            <div className="d-flex gap-2 mt-3 justify-content-center flex-wrap">
              {galleryImages.map((img, idx) => (
                <div
                  key={img.key || idx}
                  className={`border rounded-3 p-1 ${mainImg === img.path ? "border-warning" : "border-light"}`}
                  style={{
                    cursor: "pointer",
                    width: 60,
                    height: 60,
                    background: "#fafafa",
                    boxSizing: "border-box",
                  }}
                  onClick={() => setMainImg(img.path)}
                >
                  <img
                    src={img.path}
                    alt={product.name}
                    className="w-100 h-100"
                    style={{ objectFit: "contain", borderRadius: 8 }}
                  />
                </div>
              ))}
            </div>
          </div>
        </div>
        {/* Right: Product Info */}
        <div className="col-12 col-lg-6 p-0">
          <div className="ps-lg-3">
            <div className="bg-white rounded-4 p-4 shadow-sm border h-100 d-flex flex-column">
              {/* Brand badge */}
              {product.brand && (
                <div className="mb-2 d-flex align-items-center gap-2">
                  <Link
                    href={`/brand/${product.brand.id}`}
                    className="text-decoration-none fw-semibold snap-shadow text-primary px-2 py-1 rounded"
                    style={{ color: "#222", fontSize: 12 }}
                  >
                    Brand: {product.brand.name}
                  </Link>
                </div>
              )}
              <h4 className="fw-bold mb-2">{product.name}</h4>
              <div className="mb-2">
                <span className="fw-bold" style={{ fontSize: 18, color: "#222" }}>{moneyBDT(price)}</span>
                {oldPrice && (
                  <span className="text-muted ms-2 text-decoration-line-through" style={{ fontSize: 16 }}>
                    {moneyBDT(oldPrice)}
                  </span>
                )}
                {selectedVariationData?.discount > 0 && (
                  <span className="badge bg-warning text-dark ms-2">
                    {selectedVariationData.discount_type === "flat" 
                      ? `${moneyBDT(selectedVariationData.discount)} OFF` 
                      : `${selectedVariationData.discount}% OFF`}
                  </span>
                )}
                {!selectedVariationData && product.discount > 0 && (
                  <span className="badge bg-warning text-dark ms-2">
                    {product.discount_type === "flat" ? `${moneyBDT(product.discount)} OFF` : `${product.discount}% OFF`}
                  </span>
                )}
              </div>
              <div className="w-100">
                <span className={` ${stock > 0 ? "text-success" : "text-danger"} fw-semibold fs-12`}>
                  Availability: {stock > 0 ? "In Stock" : "Out of Stock"}
                </span>
                <span className="ms-3 text-muted small fs-12">
                  SKU: {selectedVariationData?.sku || product.code}
                </span>
              </div>
              <div className="w-100">
                {/* Short details */}
                {product.short_details && (
                  <div 
                    className="my-3" 
                    dangerouslySetInnerHTML={{ __html: product.short_details }}
                    style={{ 
                      wordWrap: "break-word", 
                      overflowWrap: "break-word", 
                      whiteSpace: "normal",
                      width: "100%",
                      maxWidth: "100%"
                    }}
                  />
                )}
              </div>
            </div>
          
            <div className="bg-white rounded-4 p-4 my-3 shadow-sm border h-100 d-flex flex-column">
              {/* Color selection - using colors array */}
              {colorSwatches?.length > 0 && (
                <div className="mb-3">
                  <div className="fw-semibold mb-1">Color:</div>
                  <div className="d-flex flex-wrap gap-2">
                    {colorSwatches.map((c, idx) => (
                      <button
                        key={c.name || idx}
                        type="button"
                        className={`btn btn-sm border d-flex align-items-center gap-2 ${selectedColor === c.name ? "border-warning" : "border-light"}`}
                        style={{
                          background: "#fff",
                          minWidth: 44,
                          borderRadius: 20,
                          fontWeight: 500,
                          color: "#222",
                          boxShadow: selectedColor === c.name ? "0 0 0 2px #F67535" : "none",
                        }}
                        onClick={() => {
                          setSelectedColor(c.name);
                          if (c.image) setMainImg(c.image);
                        }}
                      >
                        <span
                          style={{
                            display: "inline-block",
                            width: 18,
                            height: 18,
                            borderRadius: "50%",
                            background: c.code,
                            border: "1px solid #ddd",
                          }}
                        />
                        {c.name}
                      </button>
                    ))}
                  </div>
                </div>
              )}
              
              {/* Choice Options (RAM, Storage, etc.) */}
              {product.choice_options?.length > 0 && (
                <div className="mb-3">
                  {product.choice_options.map((choice) => (
                    <div key={choice.name} className="mb-3">
                      <div className="fw-semibold mb-1">{choice.title}:</div>
                      <div className="d-flex flex-wrap gap-2">
                        {choice.options.map((option) => {
                          const isSelected = selectedOptions[choice.name] === option;
                          return (
                            <button
                              key={option}
                              type="button"
                              className={`btn btn-sm border ${isSelected ? "border-warning" : "border-light"}`}
                              style={{
                                background: "#fff",
                                minWidth: 44,
                                borderRadius: 20,
                                fontWeight: 500,
                                color: "#222",
                                boxShadow: isSelected ? "0 0 0 2px #F67535" : "none",
                              }}
                              onClick={() => {
                                setSelectedOptions(prev => ({
                                  ...prev,
                                  [choice.name]: option
                                }));
                              }}
                            >
                              {option}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  ))}
                </div>
              )}
              
              {/* Quantity */}
              <div className="mb-3">
                <div className="fw-semibold mb-1">Select Quantity:</div>
                <div className="input-group" style={{ maxWidth: 140 }}>
                  <button
                    className="btn btn-outline-secondary"
                    type="button"
                    onClick={() => setQty((q) => Math.max(1, q - 1))}
                    disabled={qty <= 1}
                  >-</button>
                  <input
                    type="number"
                    className="form-control text-center"
                    value={qty}
                    min={1}
                    max={stock}
                    onChange={(e) => setQty(Math.max(1, Math.min(stock, Number(e.target.value) || 1)))}
                    style={{ width: 50 }}
                  />
                  <button
                    className="btn btn-outline-secondary"
                    type="button"
                    onClick={() => setQty((q) => Math.min(stock, q + 1))}
                    disabled={qty >= stock}
                    title = {qty >= stock ? "Maximum quantity reached" : ""}
                  >{qty >= stock ? "Max" : "+"}</button>
                </div>
              </div>
            </div>  
            
            {/* Product Add-ons Section */}
            {addons.length > 0 && (
              <div className="bg-white rounded-4 p-4 my-3 shadow-sm border">
                <div className="fw-bold mb-3">Product Add-ons</div>
                <div className="d-flex flex-column gap-3">
                  {addons.map((addon) => {
                    const isFree = Number(addon.addons_price) === 0;
                    const hasDiscount = Number(addon.unit_price) > Number(addon.addons_price);
                    const checked = selectedAddons.includes(addon.id);
                    return (
                      <label
                        key={addon.id}
                        className={`d-flex align-items-center gap-3 p-3 rounded-3 border ${checked ? "border-warning" : "border-light"} bg-light`}
                        style={{ cursor: addon.addons_stock > 0 ? "pointer" : "not-allowed", opacity: addon.addons_stock > 0 ? 1 : 0.6 }}
                      >
                        <input
                          type="checkbox"
                          className="form-check-input"
                          checked={checked}
                          disabled={addon.addons_stock <= 0}
                          onChange={() => handleAddonCheck(addon.id)}
                          style={{ marginRight: 12, width: 20, height: 20 }}
                        />
                        <img
                          src={addon.thumbnail_full_url?.path}
                          alt={addon.name}
                          style={{ width: 48, height: 48, objectFit: "contain", borderRadius: 8, background: "#fff" }}
                        />
                        <div className="flex-grow-1">
                          <div className="fw-semibold">{addon.name}</div>
                          <div className="d-flex gap-2 mt-1">
                            {hasDiscount && (
                              <span className="badge bg-success-subtle text-success">Addons Discount</span>
                            )}
                            {isFree && (
                              <span className="badge bg-info-subtle text-info">Free</span>
                            )}
                          </div>
                        </div>
                        <div className="text-end">
                          <div className="fw-bold" style={{ fontSize: 16 }}>
                            ৳{Number(addon.addons_price).toLocaleString("en-BD")}
                          </div>
                          {hasDiscount && (
                            <div className="text-muted text-decoration-line-through" style={{ fontSize: 14 }}>
                              ৳{Number(addon.unit_price).toLocaleString("en-BD")}
                            </div>
                          )}
                        </div>
                      </label>
                    );
                  })}
                </div>
              </div>
            )}
            
            <div className="bg-white rounded-4 p-4 shadow-sm border h-100 d-flex flex-column">
              {/* Actions */}
              <div className="d-flex gap-3 mb-3 flex-wrap">
                {stock > 0 ? (
                  <>
                    <button
                      className="btn btn-warning fw-bold px-4 rounded-pill"
                      style={{ background: "#F67535", color: "#fff" }}
                      onClick={() => handleAddToCart(false)}
                      disabled={adding || stock < 1}
                    >
                      <i className="fas fa-cart-plus me-2"></i>
                      {adding ? "Adding..." : "Add To Cart"}
                    </button>
                    <button
                      className="btn btn-outline-dark fw-bold px-4 rounded-pill"
                      onClick={() => handleAddToCart(true)}
                      disabled={adding || stock < 1}
                    >
                      <i className="fas fa-shopping-cart me-2"></i>Shop Now
                    </button>
                  </>
                ) : isAuth ? (
                  restockStatus === "requested" ? (
                    <button
                      className="btn btn-outline-secondary fw-bold px-4 rounded-pill"
                      disabled
                      style={{ color: "#888", borderColor: "#bbb" }}
                    >
                      <i className="fas fa-check-circle me-2"></i>
                      Already Requested
                    </button>
                  ) : (
                    <button
                      className="btn btn-outline-danger text-danger fw-bold px-4 rounded-pill"
                      style={{ color: "#F67535", borderColor: "#F67535" }}
                      onClick={handleRestockRequest}
                      disabled={restockLoading}
                    >
                      <i className="fas fa-times-circle me-2"></i>
                      {restockLoading ? "Requesting..." : "Request Restock"}
                    </button>
                  )
                ) : (
                  <button
                    className="btn btn-outline-danger text-danger fw-bold px-4 rounded-pill"
                    onClick={() => toast.info("Please login to request restock.")}
                  >
                    <i className="fas fa-times-circle me-2"></i>
                    Request Restock
                  </button>
                )}
              </div>
            </div>
            
            {/* EMI, Whatsapp, etc. */}
            <div className="d-flex gap-3 mt-3 align-items-center flex-wrap">
              {is_emi_enabled && (
                <span className="badge bg-light text-dark border px-3 py-2">
                  <i className="fas fa-credit-card me-2"></i>
                  EMI Available{" "}
                  <a
                    href="#"
                    className="text-primary ms-1"
                    id="emiPlans"
                    onClick={e => {
                      e.preventDefault();
                      setEmiModalOpen(true);
                    }}
                  >
                    View Plans
                  </a>
                </span>
              )}
              {whatsappActive && whatsappPhone && (
                <a
                  href={`https://wa.me/${whatsappPhone.replace(/\D/g, "")}?text=${encodeURIComponent(
                    `I want to know more about this product: ${typeof window !== "undefined" ? window.location.href : ""}`
                  )}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="badge bg-success-subtle text-success border px-3 py-2"
                >
                  <i className="fab fa-whatsapp me-2"></i>Whatsapp
                </a>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Tabs: Specification, Description, FAQ, Reviews */}
      <div className="row mt-5">
        <div className="col-12 col-lg-8">
          <div className="d-flex gap-2 mb-4 flex-wrap">
            {hasSpec && (
              <button
                className={`btn ${tab === "spec" ? "btn-warning text-white" : "btn-outline-light border"} fw-semibold nav-btn`}
                style={{ borderRadius: 8, minWidth: 140 }}
                onClick={() => setTab("spec")}
              >
                Specification
              </button>
            )}
            <button
              className={`btn ${tab === "desc" ? "btn-warning text-white" : "btn-outline-light border"} fw-semibold nav-btn`}
              style={{ borderRadius: 8, minWidth: 140 }}
              onClick={() => setTab("desc")}
            >
              Description
            </button>
            <button
              className={`btn ${tab === "faq" ? "btn-warning text-white" : "btn-outline-light border"} fw-semibold nav-btn`}
              style={{ borderRadius: 8, minWidth: 140 }}
              onClick={() => setTab("faq")}
            >
              FAQ
            </button>
            {reviewsCount > 0 && (
              <button
                className={`btn ${tab === "reviews" ? "btn-warning text-white" : "btn-outline-light border"} fw-semibold nav-btn`}
                style={{ borderRadius: 8, minWidth: 140 }}
                onClick={() => setTab("reviews")}
              >
                Reviews
              </button>
            )}
          </div>
          
          <div className="bg-whitep-4">
            {tab === "spec" && hasSpec && (
              <>
                <h4 className="fw-bold mb-3">Specification</h4>
                {specificationRows.length > 0 ? (
                  <div className="table-responsive spec-table-wrapper">
                    <table className="table align-middle mb-0">
                      <tbody>
                        {specificationRows}
                      </tbody>
                    </table>
                  </div>
                ) : (
                  <div className="text-center py-5 text-muted">No specification found.</div>
                )}
              </>
            )}
            {tab === "desc" && (
              <>
                <h4 className="fw-bold mb-3">Description</h4>
                <div dangerouslySetInnerHTML={{  __html: normalizeTableHtml(product.details) || "<div class='text-muted'>No description found.</div>" }} />
              </>
            )}
            {tab === "faq" && (
              <>
                <h4 className="fw-bold mb-3">FAQ</h4>
                {faqs.length > 0 ? (
                  <div className="accordion" id="productFaqAccordion">
                    {faqs.map((faq, idx) => (
                      <div className="accordion-item" key={idx}>
                        <h2 className="accordion-header" id={`faq-heading-${idx}`}>
                          <button
                            className={`accordion-button${idx !== 0 ? " collapsed" : ""}`}
                            type="button"
                            data-bs-toggle="collapse"
                            data-bs-target={`#faq-collapse-${idx}`}
                            aria-expanded={idx === 0 ? "true" : "false"}
                            aria-controls={`faq-collapse-${idx}`}
                          >
                            {faq.question}
                          </button>
                        </h2>
                        <div
                          id={`faq-collapse-${idx}`}
                          className={`accordion-collapse collapse${idx === 0 ? " show" : ""}`}
                          aria-labelledby={`faq-heading-${idx}`}
                          data-bs-parent="#productFaqAccordion"
                        >
                          <div className="accordion-body">{faq.answer}</div>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-5 text-muted">No FAQs found for this product.</div>
                )}
              </>
            )}
            {tab === "reviews" && (
              <div>
                <div className="d-flex flex-wrap align-items-center justify-content-between mb-4">
                  <div className="d-flex align-items-center gap-4">
                    <div style={{ fontSize: 48, fontWeight: 700, color: "#222" }}>
                      {averageReview.toFixed(2)}
                    </div>
                    <div>
                      <div style={{ fontSize: 24, color: "#F67535" }}>
                        {"★".repeat(Math.round(averageReview))}{" "}
                        <span style={{ color: "#bbb", fontSize: 18 }}>
                          {"★".repeat(5 - Math.round(averageReview))}
                        </span>
                      </div>
                      <div style={{ fontSize: 16, color: "#888" }}>
                        {reviewsCount} Rating{reviewsCount > 1 ? "s" : ""}
                      </div>
                    </div>
                  </div>
                  <div style={{ minWidth: 200 }}>
                    <div>Excellent <span className="ms-2">{ratingBreakdown[5]}</span></div>
                    <div>Good <span className="ms-2">{ratingBreakdown[4]}</span></div>
                    <div>Average <span className="ms-2">{ratingBreakdown[3]}</span></div>
                    <div>Below Average <span className="ms-2">{ratingBreakdown[2]}</span></div>
                    <div>Poor <span className="ms-2">{ratingBreakdown[1]}</span></div>
                  </div>
                </div>
                <div className="bg-light rounded-3 py-2 px-3 mb-3 text-center fw-semibold" style={{ fontSize: 18 }}>
                  Product Review
                </div>
                {reviews.length === 0 && (
                  <div className="text-center text-muted py-5">No reviews found.</div>
                )}
                {reviews.map((review) => (
                  <div key={review.id} className="d-flex align-items-start gap-3 py-3 border-bottom">
                    <div>
                      <img
                        src={review.customer?.image_full_url?.path || "/user.png"}
                        alt={review.customer?.name || "User"}
                        style={{ width: 56, height: 56, borderRadius: "50%", objectFit: "cover", border: "2px solid #eee" }}
                      />
                    </div>
                    <div className="flex-grow-1">
                      <div className="fw-bold">{review.customer?.name || "User"}</div>
                      <div className="text-warning" style={{ fontSize: 16 }}>
                        {"★".repeat(Math.round(review.rating))}
                        <span className="text-muted" style={{ fontSize: 14 }}>
                          {"★".repeat(5 - Math.round(review.rating))}
                        </span>
                        <span className="ms-2 text-dark">{review.rating} / 5</span>
                      </div>
                      <div className="mt-2">{review.comment}</div>
                      {Array.isArray(review.attachment_full_url) && review.attachment_full_url.length > 0 && (
                        <div className="d-flex gap-2 mt-2">
                          {review.attachment_full_url.map((img, idx) => (
                            <button
                              key={img.key || idx}
                              type="button"
                              className="p-0 border-0 bg-transparent"
                              style={{ outline: "none" }}
                              onClick={() => handlePreview(review.attachment_full_url, idx)}
                            >
                              <img
                                src={img.path}
                                alt="Review"
                                style={{ width: 64, height: 64, objectFit: "cover", borderRadius: 8, border: "1px solid #eee", cursor: "pointer" }}
                              />
                            </button>
                          ))}
                        </div>
                      )}
                    </div>
                    <div className="text-end text-muted" style={{ minWidth: 100 }}>
                      {review.created_at ? new Date(review.created_at).toLocaleDateString("en-US", { year: "numeric", month: "short", day: "2-digit" }) : ""}
                    </div>
                  </div>
                ))}
                
                {/* Image Preview Modal */}
                {previewImg && (
                  <div
                    className="review-img-modal"
                    tabIndex={-1}
                    onClick={closePreview}
                    style={{
                      position: "fixed",
                      top: 0,
                      left: 0,
                      width: "100vw",
                      height: "100vh",
                      background: "rgba(0,0,0,0.8)",
                      zIndex: 99999,
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                    }}
                  >
                    <div
                      style={{
                        position: "relative",
                        maxWidth: "90vw",
                        maxHeight: "90vh",
                        display: "flex",
                        alignItems: "center",
                      }}
                      onClick={e => e.stopPropagation()}
                    >
                      <button
                        type="button"
                        className="btn btn-light rounded-circle"
                        style={{ position: "absolute", left: -50, top: "50%", transform: "translateY(-50%)", zIndex: 2, fontSize: 24, width: 40, height: 40, display: "flex", alignItems: "center", justifyContent: "center" }}
                        onClick={showPrev}
                        disabled={previewImg.list.length <= 1}
                        tabIndex={0}
                      >
                        <i className="fa fa-chevron-left"></i>
                      </button>
                      <img
                        src={previewImg.list[previewImg.idx]?.path}
                        alt="Preview"
                        style={{
                          maxWidth: "80vw",
                          maxHeight: "80vh",
                          borderRadius: 12,
                          boxShadow: "0 4px 32px #0008",
                          background: "#fff",
                        }}
                      />
                      <button
                        type="button"
                        className="btn btn-light rounded-circle"
                        style={{ position: "absolute", right: -50, top: "50%", transform: "translateY(-50%)", zIndex: 2, fontSize: 24, width: 40, height: 40, display: "flex", alignItems: "center", justifyContent: "center" }}
                        onClick={showNext}
                        disabled={previewImg.list.length <= 1}
                        tabIndex={0}
                      >
                        <i className="fa fa-chevron-right"></i>
                      </button>
                      <button
                        type="button"
                        className="btn btn-danger rounded-circle"
                        style={{ position: "absolute", top: -20, right: -25, zIndex: 3, fontSize: 20, width: 40, height: 40, display: "flex", alignItems: "center", justifyContent: "center" }}
                        onClick={closePreview}
                        tabIndex={0}
                      >
                        <i className="fa fa-times"></i>
                      </button>
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
        
        <div className="col-12 col-lg-4">
          {/* recently viewed products place holder */}
          {recentlyViewed.length > 0 && (
            <div className="bg-white p-3">
              <h5 className="fw-bold mb-3">
                <i className="fas fa-history me-2" style={{ color: "#F67535" }}></i>Recently Viewed
              </h5>
              <div className="d-flex flex-column gap-3">
                {recentlyViewed.map((p, idx) => (
                  <div key={`${p.id}-${idx}`} style={{ position: "relative" }}>
                    {/* Show "Currently Viewing" badge if this is the current product */}
                    {p.id === product.id && (
                      <div
                        style={{
                          position: "absolute",
                          top: 8,
                          right: 8,
                          zIndex: 10,
                          background: "#F67535",
                          color: "#fff",
                          padding: "4px 8px",
                          borderRadius: "4px",
                          fontSize: "11px",
                          fontWeight: 600,
                        }}
                      >
                        Currently Viewing
                      </div>
                    )}
                    <ProductCardType2 product={p} />
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Related Products Section */}
      {relatedProducts.length > 0 && (
        <div className="row mt-5">
          <div className="col-12">
            <div className="d-flex justify-content-between align-items-center mb-4">
              <h3 className="fw-bold mb-0">Related Product</h3>
              <div className="d-flex gap-2">
                <button
                  className="btn btn-outline-secondary rounded-circle d-flex align-items-center justify-content-center"
                  style={{ width: 40, height: 40 }}
                  onClick={() => handleCarouselScroll("prev")}
                  title="Previous"
                >
                  <i className="fas fa-chevron-left"></i>
                </button>
                <button
                  className="btn btn-dark rounded-circle d-flex align-items-center justify-content-center"
                  style={{ width: 40, height: 40 }}
                  onClick={() => handleCarouselScroll("next")}
                  title="Next"
                >
                  <i className="fas fa-chevron-right"></i>
                </button>
              </div>
            </div>

            {/* Carousel */}
            <div
              ref={carouselRef}
              className="d-flex gap-3 overflow-auto pb-3"
              style={{
                scrollBehavior: "smooth",
                scrollbarWidth: "none",
              }}
            >
              {relatedProducts.map((prod, idx) => (
                <div
                  key={`${prod.id}-${idx}`}
                  style={{
                    minWidth: 250,
                    maxWidth: 250,
                    flex: "0 0 250px",
                  }}
                >
                  <ProductCard product={prod} />
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* EMI Modal */}
      {emiModalOpen && (
        <div className="emi-modal-backdrop" onClick={() => setEmiModalOpen(false)}>
          <div
            className="emi-modal"
            onClick={e => e.stopPropagation()}
            style={{
              width: "95%",
              maxWidth: 900,
              maxHeight: "90vh",
              background: "#fff",
              borderRadius: 16,
              boxShadow: "0 8px 32px rgba(0,0,0,0.18)",
              display: "flex",
              flexDirection: window.innerWidth < 768 ? "column" : "row",
              zIndex: 9999,
              position: "fixed",
              top: "50%",
              left: "50%",
              transform: "translate(-50%, -50%)",
              overflow: "hidden"
            }}
          >
            {/* Left Section - Banks */}
            <div style={{ 
              width: window.innerWidth < 768 ? "100%" : 315,
              borderRight: window.innerWidth < 768 ? "none" : "1px solid #eee",
              borderBottom: window.innerWidth < 768 ? "1px solid #eee" : "none",
              display: "flex",
              flexDirection: "column",
              maxHeight: window.innerWidth < 768 ? "35%" : "100%",
              background: "#fff"
            }}>
              {/* Banks Header */}
              <div style={{ 
                padding: "16px",
                borderBottom: "1px solid #eee",
                background: "#fff",
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center"
              }}>
                <div className="fw-bold" style={{ fontSize: 16 }}>EMI Banks</div>
                <button 
                  className="btn-close d-md-none" 
                  onClick={() => setEmiModalOpen(false)}
                  aria-label="Close"
                ></button>
              </div>

              {/* Scrollable Bank List - Vertical Scroll for Mobile */}
              <div style={{ 
                overflowY: "auto",
                padding: "12px",
                flex: 1,
                maxHeight: window.innerWidth < 768 ? "calc(35vh - 60px)" : "auto"
              }}>
                {emiLoading ? (
                  <div className="text-center py-4">
                    <div className="spinner-border text-primary" size="sm" />
                  </div>
                ) : (
                  <div style={{ 
                    display: "flex",
                    flexDirection: "column",
                    gap: "8px"
                  }}>
                    {emiBanks.map(bank => (
                      <button
                        key={bank.id}
                        className={`w-100 btn ${selectedBank?.id === bank.id ? "btn-warning text-white" : "btn-outline-secondary"}`}
                        style={{
                          borderRadius: 8,
                          fontWeight: 500,
                          fontSize: 14,
                          padding: "12px",
                          textAlign: "left",
                          border: selectedBank?.id === bank.id ? "none" : "1px solid #dee2e6",
                          whiteSpace: "normal",
                          wordBreak: "break-word",
                          minHeight: "48px"
                        }}
                        onClick={() => {
                          setSelectedBank(bank);
                          setSelectedPlan(null);
                        }}
                      >
                        <span>{bank.name}</span>
                        {bank.is_online && <span className="badge bg-info ms-2" style={{ fontSize: 10 }}>Online</span>}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </div>

            {/* Right Section - Plans */}
            <div style={{ 
              flex: 1,
              display: "flex",
              flexDirection: "column",
              maxHeight: window.innerWidth < 768 ? "65%" : "100%",
              background: "#f8f9fa"
            }}>
              {/* Plans Header */}
              <div style={{ 
                padding: "16px",
                borderBottom: "1px solid #dee2e6",
                background: "#fff",
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center"
              }}>
                <div className="fw-bold" style={{ fontSize: 16 }}>
                  {selectedBank ? selectedBank.name : "Select a Bank"}
                </div>
                <button 
                  className="btn btn-sm btn-outline-secondary d-none d-md-block" 
                  onClick={() => setEmiModalOpen(false)}
                >
                  <i className="fas fa-times"></i>
                </button>
              </div>

              {/* Scrollable Content */}
              <div style={{ 
                overflowY: "auto",
                padding: "16px",
                flex: 1
              }}>
                {selectedBank ? (
                  <>
                    {/* Price Input - Full width on mobile */}
                    <div className="mb-4">
                      <label className="form-label fw-semibold" style={{ fontSize: 14 }}>Product Price (৳)</label>
                      <input
                        type="number"
                        className="form-control"
                        value={emiPrice}
                        min={1}
                        onChange={e => setEmiPrice(Number(e.target.value) || 1)}
                        style={{ 
                          width: "100%",
                          maxWidth: window.innerWidth < 768 ? "100%" : "200px",
                          padding: "10px 12px"
                        }}
                      />
                    </div>

                    {/* Mobile Optimized EMI Cards Grid */}
                    {window.innerWidth < 768 ? (
                      <div>
                        <div className="fw-semibold mb-3" style={{ fontSize: 14 }}>Available EMI Plans:</div>
                        <div className="row g-2">
                          {selectedBank.plans.map(plan => {
                            const { emi, effectiveCost } = calcEmi(plan, emiPrice);
                            const isSelected = selectedPlan?.id === plan.id;
                            
                            return (
                              <div key={plan.id} className="col-6">
                                <div
                                  className={`p-2 rounded-3 border ${isSelected ? 'border-warning bg-warning-subtle' : 'border-light bg-white'}`}
                                  onClick={() => setSelectedPlan(plan)}
                                  style={{
                                    cursor: "pointer",
                                    transition: "all 0.2s",
                                    boxShadow: isSelected ? "0 2px 8px rgba(246, 117, 53, 0.15)" : "0 1px 3px rgba(0,0,0,0.05)",
                                    height: "100%",
                                    display: "flex",
                                    flexDirection: "column",
                                    position: "relative",
                                    padding: "12px 8px"
                                  }}
                                >
                                  {/* Selected Badge */}
                                  {isSelected && (
                                    <div style={{
                                      position: "absolute",
                                      top: -2,
                                      right: -2,
                                      background: "#ffc107",
                                      color: "#000",
                                      fontSize: 10,
                                      padding: "2px 6px",
                                      borderRadius: "12px",
                                      fontWeight: "bold"
                                    }}>
                                      Selected
                                    </div>
                                  )}

                                  {/* Tenure and Charge */}
                                  <div className="d-flex justify-content-between align-items-center mb-2">
                                    <span className="fw-bold" style={{ fontSize: 15 }}>{plan.tenure_months}m</span>
                                    <span className="badge bg-primary" style={{ fontSize: 10 }}>{plan.charge_percent}%</span>
                                  </div>
                                  
                                  {/* EMI Amount */}
                                  <div className="mb-1">
                                    <small className="text-muted d-block" style={{ fontSize: 11 }}>Monthly EMI</small>
                                    <span className="fw-semibold" style={{ fontSize: 16 }}>
                                      ৳{emi ? emi.toLocaleString("en-BD", { maximumFractionDigits: 0 }) : "-"}
                                    </span>
                                  </div>
                                  
                                  {/* Total Cost */}
                                  <div className="mt-auto">
                                    <small className="text-muted d-block" style={{ fontSize: 11 }}>Total</small>
                                    <span className="fw-medium" style={{ fontSize: 13 }}>
                                      ৳{(emiPrice + effectiveCost).toLocaleString("en-BD", { maximumFractionDigits: 0 })}
                                    </span>
                                  </div>
                                  
                                  {/* Extra Cost (if any) */}
                                  {effectiveCost > 0 && (
                                    <div className="mt-1">
                                      <small className="text-danger" style={{ fontSize: 10 }}>
                                        +৳{effectiveCost.toLocaleString("en-BD", { maximumFractionDigits: 0 })} extra
                                      </small>
                                    </div>
                                  )}
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    ) : (
                      /* Desktop Table View */
                      <div>
                        <div className="fw-semibold mb-3">Available EMI Plans:</div>
                        <div className="table-responsive" style={{ 
                          borderRadius: "8px",
                          border: "1px solid #dee2e6",
                          maxHeight: "300px",
                          overflowY: "auto"
                        }}>
                          <table className="table table-hover align-middle mb-0">
                            <thead style={{ 
                              background: "#f8f9fa",
                              position: "sticky",
                              top: 0,
                              zIndex: 5
                            }}>
                              <tr>
                                <th className="px-3 py-2">Tenure</th>
                                <th className="px-3 py-2">Charge</th>
                                <th className="px-3 py-2">EMI (৳/mo)</th>
                                <th className="px-3 py-2">Total Cost</th>
                              </tr>
                            </thead>
                            <tbody>
                              {selectedBank.plans.map(plan => {
                                const { emi, effectiveCost } = calcEmi(plan, emiPrice);
                                const isSelected = selectedPlan?.id === plan.id;
                                
                                return (
                                  <tr 
                                    key={plan.id} 
                                    onClick={() => setSelectedPlan(plan)}
                                    style={{ 
                                      cursor: "pointer",
                                      backgroundColor: isSelected ? "#fff3cd" : "transparent",
                                      transition: "background-color 0.2s"
                                    }}
                                    className="emi-plan-row"
                                  >
                                    <td className="px-3 py-2 fw-medium">{plan.tenure_months} months</td>
                                    <td className="px-3 py-2">{plan.charge_percent}%</td>
                                    <td className="px-3 py-2 fw-semibold">
                                      ৳{emi ? emi.toLocaleString("en-BD", { maximumFractionDigits: 0 }) : "-"}
                                    </td>
                                    <td className="px-3 py-2">
                                      <span className="fw-semibold">
                                        ৳{(emiPrice + effectiveCost).toLocaleString("en-BD", { maximumFractionDigits: 0 })}
                                      </span>
                                      {effectiveCost > 0 && (
                                        <small className="text-success d-block">
                                          +৳{effectiveCost.toLocaleString("en-BD", { maximumFractionDigits: 0 })} extra
                                        </small>
                                      )}
                                    </td>
                                  </tr>
                                );
                              })}
                            </tbody>
                          </table>
                        </div>
                      </div>
                    )}

                    {/* Selected Plan Summary */}
                    {selectedPlan && (
                      <div className="mt-3">
                        <div className="alert alert-success mb-0 py-2" style={{
                          borderRadius: "8px",
                          borderLeft: "4px solid #28a745",
                          fontSize: window.innerWidth < 768 ? 13 : 14
                        }}>
                          <div className="d-flex flex-wrap gap-2 align-items-center justify-content-between">
                            <div>
                              <span className="fw-bold">Selected: </span>
                              <span className="badge bg-success text-white ms-1">
                                {selectedPlan.tenure_months}m @ {selectedPlan.charge_percent}%
                              </span>
                            </div>
                            <div className="text-success fw-bold">
                              ৳{calcEmi(selectedPlan, emiPrice).emi.toLocaleString("en-BD", { maximumFractionDigits: 0 })}/mo
                            </div>
                          </div>
                        </div>
                      </div>
                    )}
                  </>
                ) : (
                  <div className="text-muted py-5 text-center">
                    <i className="fas fa-university fs-1 mb-3 opacity-50"></i>
                    <p style={{ fontSize: 14 }}>Select a bank to view EMI plans</p>
                  </div>
                )}
              </div>
            </div>
          </div>

          <style jsx>{`
            .emi-modal-backdrop {
              position: fixed;
              top: 0; left: 0; right: 0; bottom: 0;
              background: rgba(0,0,0,0.5);
              z-index: 9998;
              display: flex;
              align-items: center;
              justify-content: center;
              padding: 8px;
            }
            
            .emi-modal {
              animation: emiModalFadeIn 0.2s;
            }
            
            @keyframes emiModalFadeIn {
              from { 
                opacity: 0; 
                transform: translate(-50%, -48%) scale(0.98);
              }
              to { 
                opacity: 1; 
                transform: translate(-50%, -50%) scale(1);
              }
            }

            /* Row hover effect - Desktop only */
            @media (min-width: 768px) {
              .emi-plan-row:hover {
                background-color: #f0f7ff !important;
              }
              
              .emi-plan-row:active {
                background-color: #e2e6ea !important;
              }
            }

            /* Mobile Optimizations */
            @media (max-width: 767px) {
              .emi-modal {
                width: 100% !important;
                height: 100% !important;
                max-height: 100vh !important;
                border-radius: 0 !important;
                top: 0 !important;
                left: 0 !important;
                transform: none !important;
              }
              
              .emi-modal-backdrop {
                padding: 0 !important;
              }
              
              /* Enable smooth scrolling */
              .emi-modal [style*="overflow-y"] {
                -webkit-overflow-scrolling: touch;
              }
              
              /* Better touch targets */
              .emi-modal button,
              .emi-modal [role="button"] {
                min-height: 48px;
              }
              
              /* Bank list specific styles */
              .emi-modal [style*="overflow-y"]:first-of-type {
                max-height: calc(35vh - 60px);
              }
              
              /* Card styles */
              .emi-plan-card {
                -webkit-tap-highlight-color: transparent;
              }
              
              /* Custom scrollbar for better visibility */
              .emi-modal ::-webkit-scrollbar {
                width: 4px;
              }
              
              .emi-modal ::-webkit-scrollbar-track {
                background: #f1f1f1;
              }
              
              .emi-modal ::-webkit-scrollbar-thumb {
                background: #c1c1c1;
                border-radius: 4px;
              }
              
              .emi-modal ::-webkit-scrollbar-thumb:hover {
                background: #a8a8a8;
              }
            }

            /* Custom scrollbar */
            .emi-modal ::-webkit-scrollbar {
              width: 6px;
              height: 6px;
            }
            
            .emi-modal ::-webkit-scrollbar-track {
              background: #f1f1f1;
              border-radius: 4px;
            }
            
            .emi-modal ::-webkit-scrollbar-thumb {
              background: #c1c1c1;
              border-radius: 4px;
            }
            
            .emi-modal ::-webkit-scrollbar-thumb:hover {
              background: #a8a8a8;
            }

            /* Smooth transitions */
            .emi-plan-row,
            .emi-plan-card {
              transition: all 0.2s ease;
            }

            /* Tablet and up */
            @media (min-width: 768px) {
              .emi-modal {
                min-height: 500px;
              }
            }
          `}</style>
        </div>
      )}

      <style>{`
        .spec-table-wrapper {
          border-radius: .75rem;
          border: 1px solid #e5e7eb;
        }

        .spec-table-wrapper table tr :nth-child(odd) {
          background-color: #fafafa;
          border-right: 1px solid #e5e7eb;
        }

        .product-zoom-img {
          transition: transform 0.2s;
        }
        .product-zoom-img:hover {
          transform: scale(1.08);
          z-index: 2;
        }
        .nav-btn {
          color:#333;
          transition: background-color 0.2s, color 0.2s, border-color 0.2s;
        }
        .nav-btn:hover {
          background-color: #F67535 !important;
          color: #fff !important;
          border-color: #F67535 !important;
        }

        /* Hide scrollbar for carousel */
        div::-webkit-scrollbar {
          display: none;
        }
        
        .related-product-carousel {
          scroll-behavior: smooth;
          overflow-x: auto;
          overflow-y: hidden;
        }
        
        .related-product-carousel::-webkit-scrollbar {
          display: none;
        }

        .product-addon-badge {
          font-size: 12px;
          font-weight: 600;
          padding: 2px 8px;
          border-radius: 6px;
          margin-left: 6px;
        }
        .review-img-modal {
          animation: fadeIn .15s;
        }
        @keyframes fadeIn {
          from { opacity: 0; }
          to { opacity: 1; }
        }
        .review-img-thumb:hover {
          box-shadow: 0 0 0 2px #F67535;
        }
      `}</style>
    </div>
  );
}