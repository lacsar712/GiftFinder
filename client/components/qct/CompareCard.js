import React, { useState } from 'react';
import { Button, Card, CardActions, CardContent, CardMedia, Menu, MenuItem, Typography } from '@mui/material';
import { formatPrice, formatOverBudgetDiff } from '../../store/qct/format';
import { isOverBudget } from '../../store/qct/selectors';

/**
 * 对比卡片（纯展示组件，不触碰 localStorage / reducer）。
 * 图、标题、价格、超预算提示（严格 price > sourceBudget）、外链、移除、加入心愿单。
 * density=compact 时减小 padding 与图片高度（PRD 5.9）。
 * 推送心愿单后条目仍留在托盘（附录 K），只有「移除」会删条目。
 */
const CompareCard = ({ item, density, wishlists, isLoggedIn, onRemove, onAddToWishlist, onNeedLogin }) => {
  const compact = density === 'compact';
  const over = isOverBudget(item);
  const [anchorEl, setAnchorEl] = useState(null);

  const handleWishlistClick = (event) => {
    if (!isLoggedIn) {
      onNeedLogin();
      return;
    }
    setAnchorEl(event.currentTarget);
  };

  const handlePickList = (listId) => {
    setAnchorEl(null);
    onAddToWishlist(item, listId);
  };

  return (
    <Card
      variant="outlined"
      sx={{
        maxWidth: compact ? 260 : 320,
        margin: '0.5rem',
        borderColor: over ? 'error.main' : undefined,
        borderWidth: over ? 2 : 1,
      }}
    >
      {item.imageUrl ? (
        <CardMedia
          component="img"
          height={compact ? 120 : 200}
          image={item.imageUrl}
          alt={item.title}
        />
      ) : null}
      <CardContent sx={compact ? { padding: 1, '&:last-child': { paddingBottom: 1 } } : undefined}>
        <Typography variant="body1" component="div" sx={{ minHeight: compact ? '2em' : '3em' }}>
          {item.title}
        </Typography>
        <Typography variant="h6" component="div">
          {formatPrice(item.price)}
        </Typography>
        {over ? (
          <Typography variant="body2" color="error" sx={{ fontWeight: 'bold' }}>
            超出预算 {formatOverBudgetDiff(item.price, item.sourceBudget)}
          </Typography>
        ) : null}
      </CardContent>
      <CardActions>
        <Button
          size="small"
          href={item.productUrl}
          target="_blank"
          rel="noopener noreferrer"
          disabled={!item.productUrl}
        >
          查看原页
        </Button>
        <Button size="small" onClick={handleWishlistClick}>
          加入心愿单
        </Button>
        <Menu
          anchorEl={anchorEl}
          open={Boolean(anchorEl)}
          onClose={() => setAnchorEl(null)}
        >
          {wishlists.map((list) => (
            <MenuItem key={list.id} onClick={() => handlePickList(list.id)}>
              {list.name}
            </MenuItem>
          ))}
        </Menu>
        <Button size="small" color="secondary" onClick={() => onRemove(item.listingId)}>
          移除
        </Button>
      </CardActions>
    </Card>
  );
};

export default CompareCard;
