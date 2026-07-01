export function toProductCardData(product) {
  if (!product) return null;

  const selectedVariation = Array.isArray(product.variation) && product.variation.length > 0
    ? product.variation.find((variation) => Number(variation.is_default) === 1) || product.variation[0]
    : null;

  return {
    id: product.id,
    name: product.name,
    slug: product.slug,
    unit_price: product.unit_price,
    discount: product.discount,
    discount_type: product.discount_type,
    current_stock: product.current_stock,
    is_snaperp_managed: product.is_snaperp_managed,
    snaperp_allow_overselling: product.snaperp_allow_overselling,
    snaperp_force_stock_out: product.snaperp_force_stock_out,
    allow_overselling: product.allow_overselling,
    force_stock_out: product.force_stock_out,
    is_stock_out: product.is_stock_out,
    stock_status: product.stock_status,
    thumbnail_full_url: product.thumbnail_full_url?.path
      ? { path: product.thumbnail_full_url.path }
      : product.thumbnail_full_url,
    variation: selectedVariation
      ? [{
          type: selectedVariation.type,
          price: selectedVariation.price,
          discount: selectedVariation.discount,
          discount_type: selectedVariation.discount_type,
          qty: selectedVariation.qty,
          is_default: 1,
        }]
      : [],
    color_images_full_url_for_api: Array.isArray(product.color_images_full_url_for_api)
      ? product.color_images_full_url_for_api.map((item) => ({
          color: item.color,
          image_name: item.image_name?.path ? { path: item.image_name.path } : item.image_name,
        }))
      : [],
  };
}

export function toProductCardList(products = []) {
  return products.map(toProductCardData).filter(Boolean);
}
