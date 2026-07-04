export function getDisplayProductData(product) {
  if (!product) return null;

  const isEnabledFlag = (value) => value === true || value === 1 || value === "1" || value === "true";

  let selectedVariation = null;

  let unit_price = product?.unit_price ?? 0;
  let discount = product?.discount ?? 0;
  let discountType = product?.discount_type;
  let stock = product?.current_stock ?? 0;
  const allowOverselling = isEnabledFlag(product?.is_snaperp_managed) && (
    isEnabledFlag(product?.snaperp_allow_overselling) ||
    isEnabledFlag(product?.allow_overselling)
  );
  const forceStockOut =
    isEnabledFlag(product?.snaperp_force_stock_out) ||
    isEnabledFlag(product?.force_stock_out) ||
    isEnabledFlag(product?.is_stock_out) ||
    product?.stock_status === "forced_out";

  // Helper function to normalize strings (lowercase and remove spaces)
  const normalizeString = (str) => {
    return String(str || "").toLowerCase().replace(/\s+/g, '');
  };

  // 🔥 Variation logic
  if (Array.isArray(product?.variation) && product.variation.length > 0) {
    selectedVariation =
      product.variation.find(v => v.is_default === 1) ||
      product.variation[0];

    unit_price = selectedVariation.price;
    discount = selectedVariation.discount;
    discountType = selectedVariation.discount_type;
    stock = selectedVariation.qty ?? 0;
  }

  // 🔥 Price calculation
  let price = unit_price;
  let oldPrice = null;
  let saveText = null;

  if (discountType === "flat" && discount > 0) {
    oldPrice = unit_price;
    price = unit_price - discount;
    saveText = `৳ ${Number(discount).toLocaleString("en-BD")} OFF`;
  } else if (discountType === "percent" && discount > 0) {
    oldPrice = unit_price;
    price = unit_price - Math.round((unit_price * discount) / 100);
    saveText = `${discount}% OFF`;
  }

  // 🔥 Image logic - Updated to use normalized color names
  let image = product?.thumbnail_full_url?.path;

  if (
    selectedVariation &&
    product?.color_images_full_url_for_api?.length > 0
  ) {
    const variationType = selectedVariation.type;
    const colorName = variationType.split("-")[0]; // Get the color part from variation type
    
    // Normalize the color name from variation (remove spaces, lowercase)
    const normalizedColorFromVar = normalizeString(colorName);
    
    // Find matching color image by normalizing both sides
    const matchedColor = product.color_images_full_url_for_api.find(c => {
      // Normalize the color from API response
      const normalizedApiColor = normalizeString(c.color);
      return normalizedApiColor === normalizedColorFromVar;
    });
    
    if (matchedColor?.image_name?.path) {
      image = matchedColor.image_name.path;
    }
  }

  return {
    price,
    oldPrice,
    saveText,
    stock,
    allowOverselling,
    forceStockOut,
    isSellable: !forceStockOut && (product?.product_type !== "physical" || stock > 0 || allowOverselling),
    isBackorder: !forceStockOut && allowOverselling && stock < 1,
    availabilityText: forceStockOut
      ? "Out of Stock"
      : allowOverselling && stock < 1
        ? "Available on backorder"
        : stock > 0
          ? "In Stock"
          : "Out of Stock",
    image,
    selectedVariation,
  };
}
