import React, { useState } from 'react';
import {
  Card,
  CardMedia,
  CardContent,
  CardActions,
  Typography,
  Button,
  Box,
  Chip,
  CircularProgress,
} from '@mui/material';
import DeleteIcon from '@mui/icons-material/Delete';
import OpenInNewIcon from '@mui/icons-material/OpenInNew';
import FavoriteBorderIcon from '@mui/icons-material/FavoriteBorder';
import WarningAmberIcon from '@mui/icons-material/WarningAmber';
import { formatPrice, overBudgetDelta } from '../../store/qct/format';

/**
 * Presentational card for a single tray item.
 *
 * Business logic (remove / add-to-wishlist handlers, item data, over-budget
 * derivation) is injected via props; this file must never dispatch or touch
 * localStorage (PRD 0.9). A successful wishlist push does NOT remove the item
 * from the tray (PRD 附录 K).
 *
 * @param {object} props Component props.
 * @param {object} props.item Tray item.
 * @param {(listingId: string|number) => void} props.onRemove Remove callback.
 * @param {(item: object) => Promise<{ok: boolean, skipped?: boolean, code?: string}>} [props.onAddToWishlist] Add-to-wishlist callback.
 * @param {'comfortable'|'compact'} [props.density] Display density (M2).
 * @returns {JSX.Element} Card element.
 */
const CompareCard = ({ item, onRemove, onAddToWishlist, density = 'comfortable' }) => {
  const [pushing, setPushing] = useState(false);
  const [pushed, setPushed] = useState(false);
  const priceLabel = formatPrice(item.price);
  const delta = overBudgetDelta(item.price, item.sourceBudget);
  const over = delta > 0;
  const overLabel = over ? `超出预算 ${formatPrice(delta)}` : '';
  const isCompact = density === 'compact';

  /**
   * @returns {Promise<void>}
   */
  const handleAddToWishlist = async () => {
    if (!onAddToWishlist || pushing) return;
    setPushing(true);
    try {
      const result = await onAddToWishlist(item);
      if (result && result.ok) setPushed(true);
    } finally {
      setPushing(false);
    }
  };

  return (
    <Card
      variant="outlined"
      sx={{
        height: '100%',
        display: 'flex',
        flexDirection: 'column',
        borderRadius: 2,
        borderColor: over ? 'error.main' : undefined,
        borderWidth: over ? 2 : 1,
        boxShadow: over ? 2 : 0,
      }}
      data-listing-id={String(item.listingId)}
      data-over-budget={over ? 'true' : 'false'}
    >
      {item.imageUrl ? (
        <CardMedia
          component="img"
          height={isCompact ? '140' : '200'}
          image={item.imageUrl}
          alt={item.title}
          sx={{ objectFit: 'cover' }}
        />
      ) : (
        <Box
          sx={{
            height: isCompact ? 140 : 200,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            bgcolor: 'grey.100',
            color: 'text.secondary',
          }}
        >
          暂无图片
        </Box>
      )}
      <CardContent sx={{ flexGrow: 1, p: isCompact ? 1.5 : 2 }}>
        {over ? (
          <Chip
            icon={<WarningAmberIcon />}
            label={overLabel}
            color="error"
            size="small"
            variant="filled"
            sx={{ mb: 1, fontWeight: 'bold' }}
          />
        ) : null}
        <Typography
          variant="h6"
          component="h3"
          sx={{
            fontSize: isCompact ? '0.9rem' : '1rem',
            lineHeight: 1.3,
            mb: 1,
            display: '-webkit-box',
            WebkitLineClamp: isCompact ? 2 : 3,
            WebkitBoxOrient: 'vertical',
            overflow: 'hidden',
          }}
        >
          {item.title}
        </Typography>
        <Typography
          variant="h6"
          color={over ? 'error' : 'primary'}
          sx={{ fontWeight: 'bold' }}
        >
          {priceLabel}
        </Typography>
      </CardContent>
      <CardActions
        sx={{
          justifyContent: 'space-between',
          px: isCompact ? 1.5 : 2,
          pb: isCompact ? 1.5 : 2,
          flexWrap: 'wrap',
          gap: 1,
        }}
      >
        <Button
          size="small"
          variant="outlined"
          color="error"
          startIcon={<DeleteIcon />}
          onClick={() => onRemove(item.listingId)}
          sx={{ textTransform: 'none' }}
        >
          移除
        </Button>
        <Box sx={{ display: 'flex', gap: 1, alignItems: 'center' }}>
          {onAddToWishlist ? (
            <Button
              size="small"
              variant="contained"
              color="secondary"
              startIcon={pushing ? <CircularProgress size={14} color="inherit" /> : <FavoriteBorderIcon />}
              onClick={handleAddToWishlist}
              disabled={pushing || pushed}
              sx={{ textTransform: 'none' }}
            >
              {pushed ? '已加心愿单' : '加入心愿单'}
            </Button>
          ) : null}
          {item.productUrl ? (
            <Button
              size="small"
              variant="outlined"
              endIcon={<OpenInNewIcon />}
              href={item.productUrl}
              target="_blank"
              rel="noopener noreferrer"
              sx={{ textTransform: 'none' }}
            >
              外链
            </Button>
          ) : null}
        </Box>
      </CardActions>
    </Card>
  );
};

export default CompareCard;
