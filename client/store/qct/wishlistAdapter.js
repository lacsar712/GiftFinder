/**
 * Adapter between QCT TrayItem and the existing wishlist/gift API.
 *
 * Per PRD 4.6 this mapping lives in its own module so that neither the UI
 * components nor the qct thunks need to know the exact gift field names.
 *
 * Field mapping (TrayItem → gift):
 *   title       → name
 *   price       → price
 *   imageUrl    → image_url
 *   productUrl  → url
 *   listingId   → listingId
 */

/**
 * Convert a TrayItem into the payload shape expected by `POST /api/gifts`.
 *
 * The returned object does NOT include `wishlistId`; the thunk attaches that
 * after resolving the target wishlist.  Fields not present on TrayItem
 * (description, rating) are omitted so the server can apply its defaults.
 *
 * @param {object} item - A valid TrayItem.
 * @param {string|number} item.listingId - Etsy listing id.
 * @param {string} item.title - Product title.
 * @param {number} item.price - Numeric price.
 * @param {string} item.imageUrl - Image URL.
 * @param {string} item.productUrl - External product URL.
 * @returns {{ name: string, price: number, image_url: string, url: string, listingId: number|string }} Gift payload.
 */
export function trayItemToWishlistPayload(item) {
  return {
    name: item.title,
    price: item.price,
    image_url: item.imageUrl,
    url: item.productUrl,
    listingId: item.listingId,
  };
}

/**
 * Determine whether a gift already exists in a wishlist by listingId.
 *
 * Comparison is done after `String(...)` normalization so numeric/string ids
 * match the same way the tray does.
 *
 * @param {object} wishlist - A wishlist object with an included `gifts` array.
 * @param {string|number} listingId - The listing id to look for.
 * @returns {boolean} `true` when a gift with the same listingId already exists.
 */
export function wishlistHasListing(wishlist, listingId) {
  if (!wishlist || !Array.isArray(wishlist.gifts)) return false;
  const id = String(listingId);
  return wishlist.gifts.some((g) => String(g.listingId) === id);
}
