/**
 * QCT → wishlist adapter (PRD 4.6).
 *
 * Maps TrayItem fields onto the existing `/api/gifts` POST payload used by the
 * legacy `addToWishlist` thunk, and exposes thunks that push single / all tray
 * items into the user's default wishlist.
 *
 * Mapping (PRD 4.6):
 *   title        -> name
 *   price        -> price
 *   imageUrl     -> image_url
 *   productUrl   -> url
 *   listingId    -> listingId
 *
 * After a successful push items remain in the tray (PRD 附录 K: 推心愿单不
 * 自动 REMOVE).
 */

import axios from 'axios';

/** Error code for unauthenticated wishlist push (PRD 0.13 / 5.6). */
export const QCT_E_NEED_LOGIN = 'QCT_E003';
/** Error code for missing default wishlist (PRD 0.13 / 附录 F EC-11). */
export const QCT_E_NO_DEFAULT = 'QCT_E004';

/**
 * Convert a TrayItem into the payload expected by `POST /api/gifts`.
 *
 * @param {object} item Tray item.
 * @param {number} wishlistId Target wishlist id.
 * @returns {{name: string, price: number, image_url: string, url: string, listingId: number|string, wishlistId: number, description: string}} Gift payload.
 */
export function trayItemToWishlistPayload(item, wishlistId) {
  return {
    name: item.title,
    price: Number(item.price),
    image_url: item.imageUrl || '',
    url: item.productUrl || '',
    listingId: item.listingId,
    wishlistId,
    description: item.title,
  };
}

/**
 * @returns {string|null} The persisted auth token or null when absent.
 */
function getToken() {
  try {
    return window.localStorage.getItem('token') || window.localStorage.token || null;
  } catch (err) {
    return null;
  }
}

/**
 * Fetch the user's default wishlist (server route GET /api/wishlist/default).
 *
 * @param {string} token Auth token.
 * @returns {Promise<object|null>} Default wishlist or null when missing.
 */
async function fetchDefaultWishlist(token) {
  const res = await axios.get('/api/wishlist/default', {
    headers: { authorization: token },
  });
  return res.data || null;
}

/**
 * Determine whether a gift already exists in the wishlist (de-dupe by
 * listingId when possible, otherwise by URL — PRD 附录 F EC-20).
 *
 * @param {object} wishlist Default wishlist with included gifts.
 * @param {object} item Tray item.
 * @returns {boolean} True when already present.
 */
export function giftExistsInWishlist(wishlist, item) {
  const gifts = (wishlist && (wishlist.gifts || wishlist.Gifts)) || [];
  const targetId = String(item.listingId);
  return gifts.some((g) => {
    if (g.listingId !== undefined && g.listingId !== null &&
        String(g.listingId) === targetId) {
      return true;
    }
    if (g.url && item.productUrl && g.url === item.productUrl) return true;
    return false;
  });
}

/**
 * Thunk: push a single tray item into the default wishlist.
 *
 * Resolves with:
 *   { ok: true, skipped: false }
 *   { ok: true, skipped: true }   (already in wishlist — EC-20)
 *   { ok: false, code }           (QCT_E003 / QCT_E004)
 *
 * @param {object} item Tray item.
 * @returns {Function} Redux thunk.
 */
export const pushTrayItemToWishlist = (item) => async () => {
  const token = getToken();
  if (!token) {
    console.debug('qct_wishlist_push', { ok: false, code: QCT_E_NEED_LOGIN });
    return { ok: false, code: QCT_E_NEED_LOGIN };
  }
  try {
    const wishlist = await fetchDefaultWishlist(token);
    if (!wishlist || !wishlist.id) {
      console.debug('qct_wishlist_push', { ok: false, code: QCT_E_NO_DEFAULT });
      return { ok: false, code: QCT_E_NO_DEFAULT };
    }
    if (giftExistsInWishlist(wishlist, item)) {
      console.debug('qct_wishlist_push', { ok: true, skipped: true, listingId: item.listingId });
      return { ok: true, skipped: true };
    }
    const payload = trayItemToWishlistPayload(item, wishlist.id);
    await axios.post('/api/gifts/', payload, {
      headers: { authorization: token },
    });
    console.debug('qct_wishlist_push', { ok: true, skipped: false, listingId: item.listingId });
    return { ok: true, skipped: false };
  } catch (err) {
    console.debug('qct_wishlist_push', { ok: false, error: String(err && err.message) });
    return { ok: false, code: QCT_E_NO_DEFAULT, error: err };
  }
};

/**
 * Thunk: push every tray item into the default wishlist, de-duplicating
 * against what is already there (PRD US-06 / 附录 F EC-20).
 *
 * @param {Array<object>} items Tray items.
 * @returns {Function} Redux thunk resolving to {added, skipped, failed, needLogin}.
 */
export const pushAllToDefaultWishlist = (items) => async () => {
  const token = getToken();
  if (!token) {
    console.debug('qct_wishlist_push', { ok: false, code: QCT_E_NEED_LOGIN });
    return { added: 0, skipped: 0, failed: items.length, needLogin: true };
  }
  const wishlist = await fetchDefaultWishlist(token);
  if (!wishlist || !wishlist.id) {
    return { added: 0, skipped: 0, failed: items.length, noDefault: true };
  }
  let added = 0;
  let skipped = 0;
  let failed = 0;
  for (const item of items) {
    try {
      if (giftExistsInWishlist(wishlist, item)) {
        skipped += 1;
        continue;
      }
      const payload = trayItemToWishlistPayload(item, wishlist.id);
      await axios.post('/api/gifts/', payload, {
        headers: { authorization: token },
      });
      if (Array.isArray(wishlist.gifts)) {
        wishlist.gifts.push({ listingId: item.listingId, url: item.productUrl });
      }
      added += 1;
    } catch (err) {
      failed += 1;
    }
  }
  console.debug('qct_wishlist_push', { added, skipped, failed });
  return { added, skipped, failed, needLogin: false, noDefault: false };
};
