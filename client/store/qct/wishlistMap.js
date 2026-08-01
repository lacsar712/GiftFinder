/**
 * QCT → 心愿单字段映射适配器（PRD 4.6，单独文件 + JSDoc）。
 * 将锁定的 TrayItem 形状转换为现有 Gift 接口（POST /api/gifts）期望的 payload。
 */

/**
 * 把一条 TrayItem 转换为心愿单 Gift 创建 payload（字段映射见 PRD 4.6）。
 * title→name、price→price、imageUrl→image_url、productUrl→url、listingId→listingId。
 * @param {object} item 合法 TrayItem。
 * @param {number|string} wishlistId 目标心愿单 id。
 * @returns {{name: string, price: number, description: string, image_url: string, url: string, listingId: (string|number), rating: null, wishlistId: (number|string)}} Gift 创建 payload。
 */
export const trayItemToWishlistPayload = (item, wishlistId) => ({
  name: item.title,
  price: Number(item.price),
  description: "",
  image_url: item.imageUrl || "",
  url: item.productUrl || "",
  listingId: item.listingId,
  rating: null,
  wishlistId,
});
