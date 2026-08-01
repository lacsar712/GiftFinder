/**
 * QCT 与心愿单对接的 thunk 层（PRD 4.6 / 第 7 章 M3）。
 * 复用现有 /api/wishlist 与 /api/gifts 接口；推送成功后条目保留在托盘（附录 K）。
 */
import axios from 'axios';
import { trayItemToWishlistPayload } from './wishlistAdapter';

/**
 * 构造带 token 的请求头（与现有 wishlist thunk 一致）。
 * @returns {{headers: {authorization: string}}} axios 配置
 */
const authConfig = () => ({
  headers: { authorization: window.localStorage.token },
});

/**
 * thunk：把单条 TrayItem 推入指定心愿单；已存在同 listingId 则跳过。
 * @param {object} item TrayItem
 * @param {number|string} wishlistId 目标心愿单 id
 * @returns {function} redux thunk，resolve 为 { ok:true, skipped:boolean } 或 { ok:false, code:'QCT_E003'|'QCT_E004' }
 */
export const pushTrayItemToWishlist = (item, wishlistId) => async (dispatch, getState) => {
  if (!getState().auth || !getState().auth.id) {
    return { ok: false, code: 'QCT_E003' };
  }
  try {
    let list = (getState().wishlists || []).find((l) => l.id === wishlistId);
    if (!list) {
      list = (await axios.get(`/api/wishlist/${wishlistId}`, authConfig())).data;
    }
    if (!list || !list.id) {
      return { ok: false, code: 'QCT_E004' };
    }
    const exists = (list.gifts || []).some(
      (g) => String(g.listingId) === String(item.listingId)
    );
    if (exists) {
      console.debug('qct_wishlist_push', { listingId: String(item.listingId), skipped: true });
      return { ok: true, skipped: true };
    }
    await axios.post('/api/gifts/', {
      ...trayItemToWishlistPayload(item),
      wishlistId: list.id,
    });
    console.debug('qct_wishlist_push', { listingId: String(item.listingId), skipped: false });
    return { ok: true, skipped: false };
  } catch (err) {
    return { ok: false, code: 'QCT_E004' };
  }
};

/**
 * thunk：把托盘全部条目批量推入「默认心愿单」；已存在者跳过，汇总成功/跳过数。
 * @returns {function} redux thunk，resolve 为 { ok:true, added:number, skipped:number } 或 { ok:false, code:'QCT_E003'|'QCT_E004' }
 */
export const pushAllTrayToWishlist = () => async (dispatch, getState) => {
  if (!getState().auth || !getState().auth.id) {
    return { ok: false, code: 'QCT_E003' };
  }
  const items = getState().qct.tray.items;
  try {
    const list = (await axios.get('/api/wishlist/default', authConfig())).data;
    if (!list || !list.id) {
      return { ok: false, code: 'QCT_E004' };
    }
    const existing = new Set((list.gifts || []).map((g) => String(g.listingId)));
    let added = 0;
    let skipped = 0;
    for (const item of items) {
      if (existing.has(String(item.listingId))) {
        skipped += 1;
      } else {
        // eslint-disable-next-line no-await-in-loop
        await axios.post('/api/gifts/', {
          ...trayItemToWishlistPayload(item),
          wishlistId: list.id,
        });
        added += 1;
      }
    }
    console.debug('qct_wishlist_push', { added, skipped });
    return { ok: true, added, skipped };
  } catch (err) {
    return { ok: false, code: 'QCT_E004' };
  }
};
