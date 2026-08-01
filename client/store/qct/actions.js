/**
 * QCT action types + action creators + thunks（业务逻辑集中处，PRD 0.9）。
 * 校验（去重 / 上限 / 价格解析）在 addToTray thunk 内完成。
 */
import axios from "axios";
import {
  QCT_MAX_ITEMS,
  loadTray,
  saveTray,
  loadSession,
  saveSession,
  clearSession,
  loadPrefs,
  savePrefs,
} from "./storage";
import { trayItemToWishlistPayload } from "./wishlistMap";

/* ---- Action type 字符串（逐字锁定，PRD 0.6，禁止缩写/改大小写） ---- */
export const QCT_TRAY_ADD = "qct/tray/ADD";
export const QCT_TRAY_REMOVE = "qct/tray/REMOVE";
export const QCT_TRAY_CLEAR = "qct/tray/CLEAR";
export const QCT_TRAY_HYDRATE = "qct/tray/HYDRATE";
export const QCT_SESSION_SAVE = "qct/session/SAVE";
export const QCT_SESSION_CLEAR = "qct/session/CLEAR";
export const QCT_PREFS_SET_SORT = "qct/prefs/SET_SORT";
export const QCT_PREFS_SET_DENSITY = "qct/prefs/SET_DENSITY";

/* ---- 错误码（PRD 0.13） ---- */
export const QCT_E001 = "QCT_E001"; // 重复 listingId
export const QCT_E002 = "QCT_E002"; // 托盘已满（>=4）
export const QCT_E003 = "QCT_E003"; // 未登录无法写入心愿单
export const QCT_E004 = "QCT_E004"; // 目标心愿单不存在
export const QCT_E005 = "QCT_E005"; // session 快照缺失
export const QCT_E006 = "QCT_E006"; // 价格无法解析为 number

/* ---------- 同步 action creators ---------- */

/**
 * 用持久化托盘水合 Redux（应用启动时调用）。
 * @param {{items: Array<object>, updatedAt: number}} tray 托盘状态。
 * @returns {{type: string, tray: object}} HYDRATE action。
 */
export const hydrateTray = (tray) => ({ type: QCT_TRAY_HYDRATE, tray });

/**
 * 追加一条 TrayItem 到托盘（由 thunk 校验后派发）。
 * @param {object} item 合法 TrayItem。
 * @param {number} updatedAt 更新时间戳。
 * @returns {{type: string, item: object, updatedAt: number}} ADD action。
 */
export const addTrayItem = (item, updatedAt) => ({
  type: QCT_TRAY_ADD,
  item,
  updatedAt,
});

/**
 * 从托盘移除指定 listingId。
 * @param {string|number} listingId 目标商品 listingId。
 * @param {number} updatedAt 更新时间戳。
 * @returns {{type: string, listingId: (string|number), updatedAt: number}} REMOVE action。
 */
export const removeTrayItem = (listingId, updatedAt) => ({
  type: QCT_TRAY_REMOVE,
  listingId,
  updatedAt,
});

/**
 * 清空托盘（不影响 session，PRD 4.5）。
 * @param {number} updatedAt 更新时间戳。
 * @returns {{type: string, updatedAt: number}} CLEAR action。
 */
export const clearTrayAction = (updatedAt) => ({
  type: QCT_TRAY_CLEAR,
  updatedAt,
});

/**
 * 保存会话快照到 Redux（由 thunk 在写入 localStorage 后派发）。
 * @param {object} snapshot SessionSnapshot。
 * @returns {{type: string, snapshot: object}} SAVE action。
 */
export const saveSessionAction = (snapshot) => ({
  type: QCT_SESSION_SAVE,
  snapshot,
});

/**
 * 清除会话快照的 Redux action（仅在用户显式清会话时使用，PRD 4.5）。
 * 注意：CLEAR tray 不得调用它，避免与托盘清空耦合（附录 F EC-15）。
 * @returns {{type: string}} CLEAR session action。
 */
export const clearSessionAction = () => ({ type: QCT_SESSION_CLEAR });

/**
 * 设置排序偏好 action（由 thunk 持久化后派发）。
 * @param {string} sort 排序值：priceAsc|priceDesc|newest。
 * @returns {{type: string, sort: string}} SET_SORT action。
 */
export const setSortAction = (sort) => ({ type: QCT_PREFS_SET_SORT, sort });

/**
 * 设置密度偏好 action（由 thunk 持久化后派发）。
 * @param {string} density 密度值：comfortable|compact。
 * @returns {{type: string, density: string}} SET_DENSITY action。
 */
export const setDensityAction = (density) => ({
  type: QCT_PREFS_SET_DENSITY,
  density,
});

/* ---------- thunks ---------- */

/**
 * 应用启动时从 localStorage 水合托盘、会话与偏好（PRD 4.5）。
 * @returns {Function} redux-thunk。
 */
export const hydrateFromStorage = () => (dispatch) => {
  dispatch(hydrateTray(loadTray()));
  const session = loadSession();
  if (session) dispatch(saveSessionAction(session));
  const prefs = loadPrefs();
  dispatch(setSortAction(prefs.sort));
  dispatch(setDensityAction(prefs.density));
};

/**
 * 将一件商品加入对比托盘：校验价格→去重→上限，成功则持久化并派发 ADD。
 * 首次加入若缺 session 快照则补写（PRD 4.3 / 7-M1）。
 * @param {object} input 待加入商品，形如 TrayItem（price 允许字符串）。
 * @param {object} questions 加入瞬间的问卷状态（budget/person/category）。
 * @returns {Function} redux-thunk，dispatch 后返回 `{ok:true}` 或 `{ok:false, code}`。
 */
export const addToTray = (input, questions) => (dispatch, getState) => {
  const price = Number(input.price);
  if (input.price === "" || input.price === null || Number.isNaN(price)) {
    console.debug("qct_tray_add_fail", { code: QCT_E006, input });
    return { ok: false, code: QCT_E006 };
  }

  const items = getState().qct.tray.items;
  const duplicate = items.some(
    (it) => String(it.listingId) === String(input.listingId)
  );
  if (duplicate) {
    console.debug("qct_tray_add_fail", { code: QCT_E001, input });
    return { ok: false, code: QCT_E001 };
  }
  if (items.length >= QCT_MAX_ITEMS) {
    console.debug("qct_tray_add_fail", { code: QCT_E002, input });
    return { ok: false, code: QCT_E002 };
  }

  const now = Date.now();
  const item = {
    listingId: input.listingId,
    title: input.title || "",
    price,
    imageUrl: input.imageUrl || "",
    productUrl: input.productUrl || "",
    sourceBudget: Number(questions.budget),
    sourcePerson: questions.person,
    sourceCategory: questions.category,
    addedAt: now,
  };

  // 首次加对比时若 session 缺失则补写（PRD 4.3）
  if (!loadSession()) {
    dispatch(saveQuestionSession(questions, "/questions/result"));
  }

  const nextTray = { items: [...items, item], updatedAt: now };
  saveTray(nextTray);
  dispatch(addTrayItem(item, now));
  console.debug("qct_tray_add_ok", { listingId: item.listingId });
  return { ok: true };
};

/**
 * 从托盘移除一件并持久化。
 * @param {string|number} listingId 目标商品 listingId。
 * @returns {Function} redux-thunk。
 */
export const removeFromTray = (listingId) => (dispatch, getState) => {
  const now = Date.now();
  const items = getState().qct.tray.items.filter(
    (it) => String(it.listingId) !== String(listingId)
  );
  saveTray({ items, updatedAt: now });
  dispatch(removeTrayItem(listingId, now));
  console.debug("qct_tray_remove", { listingId });
};

/**
 * 清空托盘并持久化（不删除 session 键，PRD 4.5）。
 * @returns {Function} redux-thunk。
 */
export const clearTray = () => (dispatch) => {
  const now = Date.now();
  saveTray({ items: [], updatedAt: now });
  dispatch(clearTrayAction(now));
  console.debug("qct_tray_clear", {});
};

/**
 * 写入本次问卷会话快照到 localStorage 与 Redux（PRD 4.3）。
 * @param {object} questions 问卷状态（budget/person/category）。
 * @param {string} resultPath 结果页路径。
 * @returns {Function} redux-thunk。
 */
export const saveQuestionSession = (questions, resultPath) => (dispatch) => {
  const snapshot = {
    budget: Number(questions.budget),
    person: questions.person,
    category: questions.category,
    savedAt: Date.now(),
    resultPath: resultPath || "/questions/result",
  };
  saveSession(snapshot);
  dispatch(saveSessionAction(snapshot));
};

/**
 * 用户显式清除会话快照：删除 session 键并更新 Redux（PRD 4.5，本轮不提供 UI 入口）。
 * 与 clearTray 完全解耦，绝不由托盘清空触发（附录 F EC-15）。
 * @returns {Function} redux-thunk。
 */
export const clearQuestionSession = () => (dispatch) => {
  clearSession();
  dispatch(clearSessionAction());
};

/**
 * 设置排序偏好：更新 Redux 并持久化到 giftfinder:qct:prefs:v1（PRD 5.8 / 附录 A SetSort）。
 * @param {string} sort 排序值：priceAsc|priceDesc|newest。
 * @returns {Function} redux-thunk。
 */
export const setSort = (sort) => (dispatch, getState) => {
  dispatch(setSortAction(sort));
  savePrefs(getState().qct.prefs);
};

/**
 * 设置密度偏好：更新 Redux 并持久化到 giftfinder:qct:prefs:v1（PRD 5.9 / 附录 A SetDensity）。
 * @param {string} density 密度值：comfortable|compact。
 * @returns {Function} redux-thunk。
 */
export const setDensity = (density) => (dispatch, getState) => {
  dispatch(setDensityAction(density));
  savePrefs(getState().qct.prefs);
};

/* ---------- M3：心愿单写入（复用现有 /api/wishlist 与 /api/gifts） ---------- */

/** 认证 header 构造，复用现有 window.localStorage.token 约定。 */
const authHeader = () => ({ authorization: window.localStorage.token });

/**
 * 读取用户默认心愿单（PRD 4.6，复用 GET /api/wishlist/default）。
 * @returns {Promise<object|null>} 默认心愿单（含 gifts）或 null。
 */
const fetchDefaultWishlist = async () => {
  const res = await axios.get("/api/wishlist/default", {
    headers: authHeader(),
  });
  return res.data || null;
};

/**
 * 判断某 listingId 是否已在心愿单的 gifts 中（统一 String 比较）。
 * @param {object} wishlist 心愿单对象（含 gifts 数组）。
 * @param {string|number} listingId 目标 listingId。
 * @returns {boolean} 是否已存在。
 */
const wishlistHasListing = (wishlist, listingId) =>
  Array.isArray(wishlist && wishlist.gifts) &&
  wishlist.gifts.some((g) => String(g.listingId) === String(listingId));

/**
 * 将单条 TrayItem 加入指定心愿单；未登录返回 QCT_E003（US-06 / PRD 5.6）。
 * 成功后条目仍留在托盘（附录 K：推心愿单不自动 REMOVE）。
 * @param {object} item 待写入的 TrayItem。
 * @param {number|string} [wishlistId] 目标心愿单 id；缺省则写入默认心愿单。
 * @returns {Function} redux-thunk，async，resolve `{ok:true}` 或 `{ok:false, code}`。
 */
export const pushItemToWishlist = (item, wishlistId) => async (
  dispatch,
  getState
) => {
  if (!getState().auth.id || !window.localStorage.token) {
    console.debug("qct_wishlist_push", { ok: false, code: QCT_E003 });
    return { ok: false, code: QCT_E003 };
  }
  try {
    let targetId = wishlistId;
    if (targetId == null) {
      const def = await fetchDefaultWishlist();
      if (!def || def.id == null) {
        console.debug("qct_wishlist_push", { ok: false, code: QCT_E004 });
        return { ok: false, code: QCT_E004 };
      }
      if (wishlistHasListing(def, item.listingId)) {
        console.debug("qct_wishlist_push", { ok: true, skipped: 1 });
        return { ok: true, skipped: 1 };
      }
      targetId = def.id;
    }
    await axios.post("/api/gifts/", trayItemToWishlistPayload(item, targetId));
    console.debug("qct_wishlist_push", { ok: true, listingId: item.listingId });
    return { ok: true };
  } catch (err) {
    console.debug("qct_wishlist_push", { ok: false, error: String(err) });
    return { ok: false, code: QCT_E004 };
  }
};

/**
 * 批量把整个托盘写入默认心愿单，汇总成功 N / 跳过 M（已存在则跳过，US-06）。
 * 条目全部保留在托盘（附录 K）。
 * @returns {Function} redux-thunk，async，resolve `{ok, added, skipped, code?}`。
 */
export const pushTrayToDefaultWishlist = () => async (dispatch, getState) => {
  if (!getState().auth.id || !window.localStorage.token) {
    console.debug("qct_wishlist_push", { ok: false, code: QCT_E003 });
    return { ok: false, code: QCT_E003 };
  }
  let def;
  try {
    def = await fetchDefaultWishlist();
  } catch (err) {
    return { ok: false, code: QCT_E004 };
  }
  if (!def || def.id == null) {
    console.debug("qct_wishlist_push", { ok: false, code: QCT_E004 });
    return { ok: false, code: QCT_E004 };
  }

  const items = getState().qct.tray.items;
  let added = 0;
  let skipped = 0;
  for (const item of items) {
    if (wishlistHasListing(def, item.listingId)) {
      skipped += 1;
      continue;
    }
    try {
      await axios.post("/api/gifts/", trayItemToWishlistPayload(item, def.id));
      added += 1;
    } catch (err) {
      skipped += 1;
    }
  }
  console.debug("qct_wishlist_push", { ok: true, added, skipped });
  return { ok: true, added, skipped };
};
