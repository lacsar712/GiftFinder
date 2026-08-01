/**
 * QCT → 心愿单字段适配（PRD 4.6）。
 * 纯函数薄适配，单独文件存放，便于后续接口变动时单点修改。
 */

/**
 * 把 TrayItem 映射为 POST /api/gifts 期望的载荷（不含 wishlistId，由调用方补充）。
 * 映射：title→name、price→price、imageUrl→image_url、productUrl→url、listingId→listingId。
 * @param {object} item TrayItem
 * @returns {{url: string, name: string, price: number, image_url: string, listingId: string|number}} 心愿单 gift 载荷
 */
export const trayItemToWishlistPayload = (item) => ({
  url: item.productUrl || '',
  name: item.title || '',
  price: Number(item.price),
  image_url: item.imageUrl || '',
  listingId: item.listingId,
});
