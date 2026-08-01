/**
 * CompareCard —— 单条对比卡片（UI 展示组件，PRD 3.2）。
 * 展示：图、标题、价格、超预算提示、外链、移除；金额/超预算计算交由 format 模块。
 * 密度（comfortable|compact）仅调整 padding/图高，不改动数据（PRD 5.9）。
 */
import React from "react";
import { Card, CardMedia, CardContent, Typography, Button, Chip } from "@mui/material";
import { formatUsd, overBudgetInfo } from "../../store/qct/format";

/**
 * @param {object} props 组件属性。
 * @param {object} props.item 待展示的 TrayItem。
 * @param {Function} props.onRemove 移除回调，入参 listingId。
 * @param {Function} props.onAddToWishlist 加入心愿单回调，入参 item。
 * @param {string} [props.density] 密度：comfortable（默认）或 compact。
 * @returns {JSX.Element} 卡片元素。
 */
const CompareCard = ({ item, onRemove, onAddToWishlist, density = "comfortable" }) => {
  const compact = density === "compact";
  const over = overBudgetInfo(item);
  return (
    <Card
      variant="outlined"
      sx={{
        width: compact ? 180 : 240,
        m: 1,
        borderColor: over.isOver ? "error.main" : undefined,
        borderWidth: over.isOver ? 2 : 1,
      }}
    >
      <CardMedia
        component="img"
        height={compact ? 110 : 180}
        image={item.imageUrl || ""}
        alt={item.title}
      />
      <CardContent sx={{ p: compact ? 1 : 2 }}>
        <Typography variant={compact ? "body2" : "subtitle1"} gutterBottom>
          {item.title}
        </Typography>
        <Typography variant="body1" sx={{ fontWeight: 600 }}>
          {formatUsd(item.price)}
        </Typography>
        {over.isOver && (
          <Chip
            label={over.label}
            color="error"
            size="small"
            data-testid="qct-over-budget"
            sx={{ mt: 0.5, fontWeight: 600 }}
          />
        )}
        <Typography variant="body2" sx={{ mt: 1 }}>
          <a href={item.productUrl} target="_blank" rel="noopener noreferrer">
            查看商品
          </a>
        </Typography>
        <Button
          size="small"
          color="error"
          sx={{ mt: 1 }}
          onClick={() => onRemove(item.listingId)}
        >
          移除
        </Button>
        <Button
          size="small"
          variant="outlined"
          sx={{ mt: 1, ml: 1 }}
          onClick={() => onAddToWishlist(item)}
        >
          加入心愿单
        </Button>
      </CardContent>
    </Card>
  );
};

export default CompareCard;
