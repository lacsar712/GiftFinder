import React, { useState } from 'react';
import {
  Card,
  CardMedia,
  CardContent,
  CardActions,
  Typography,
  Button,
  Box,
  IconButton,
  Chip,
  CircularProgress,
} from '@mui/material';
import DeleteIcon from '@mui/icons-material/Delete';
import OpenInNewIcon from '@mui/icons-material/OpenInNew';
import FavoriteBorderIcon from '@mui/icons-material/FavoriteBorder';
import CheckIcon from '@mui/icons-material/Check';
import { formatPrice, overBudgetAmount } from '../../store/qct';

/**
 * A single card on the compare page.
 *
 * Pure presentational component — all business logic (remove, navigation,
 * over-budget math, wishlist push) is passed in via props or imported from
 * the pure `format` module.  No localStorage I/O or dispatch lives here.
 *
 * @param {object} props
 * @param {object} props.item - TrayItem to render.
 * @param {Function} props.onRemove - Called with listingId when remove is clicked.
 * @param {Function} props.onAddToWishlist - Called with listingId; must return a
 *   Promise resolving to `{ ok, skipped?, code? }`.
 * @param {string} [props.density] - `comfortable` (default) or `compact`.
 * @returns {JSX.Element}
 */
const CompareCard = ({ item, onRemove, onAddToWishlist, density = 'comfortable' }) => {
  const { listingId, title, price, imageUrl, productUrl, sourceBudget } = item;

  const [adding, setAdding] = useState(false);
  const [added, setAdded] = useState(false);

  const isCompact = density === 'compact';
  const overAmount = overBudgetAmount(price, sourceBudget);
  const isOverBudget = overAmount > 0;

  const imageHeight = isCompact ? 140 : 220;
  const contentPadding = isCompact ? 1.5 : 2;

  const handleAddToWishlist = async () => {
    if (adding || added) return;
    setAdding(true);
    const result = await onAddToWishlist(listingId);
    setAdding(false);
    if (result && result.ok) {
      setAdded(true);
    }
  };

  return (
    <Card
      sx={{
        maxWidth: 345,
        height: '100%',
        display: 'flex',
        flexDirection: 'column',
        border: isOverBudget ? '2px solid #e53935' : '1px solid #e0e0e0',
        boxShadow: isOverBudget
          ? '0 2px 12px rgba(229,57,53,0.25)'
          : '0 2px 8px rgba(0,0,0,0.08)',
        position: 'relative',
      }}
    >
      {isOverBudget && (
        <Chip
          label={`超出预算 ${formatPrice(overAmount)}`}
          color="error"
          size="small"
          sx={{
            position: 'absolute',
            top: 8,
            left: 8,
            zIndex: 1,
            fontWeight: 600,
          }}
        />
      )}

      {imageUrl ? (
        <CardMedia
          component="img"
          height={imageHeight}
          image={imageUrl}
          alt={title}
          sx={{ objectFit: 'cover' }}
        />
      ) : (
        <Box
          sx={{
            height: imageHeight,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            bgcolor: '#f5f5f5',
            color: '#999',
          }}
        >
          无图片
        </Box>
      )}

      <CardContent sx={{ flexGrow: 1, p: contentPadding, '&:last-child': { pb: contentPadding } }}>
        <Typography
          variant="subtitle1"
          component="div"
          sx={{
            fontWeight: 600,
            fontSize: isCompact ? '13px' : '15px',
            lineHeight: 1.3,
            marginBottom: 1,
            display: '-webkit-box',
            WebkitLineClamp: 2,
            WebkitBoxOrient: 'vertical',
            overflow: 'hidden',
          }}
        >
          {title}
        </Typography>
        <Typography
          variant="h6"
          sx={{
            fontWeight: 'bold',
            color: isOverBudget ? '#c62828' : '#333',
            fontSize: isCompact ? '1rem' : '1.25rem',
          }}
        >
          {formatPrice(price)}
        </Typography>
        {sourceBudget > 0 && (
          <Typography variant="caption" color="text.secondary">
            预算：{formatPrice(sourceBudget)}
          </Typography>
        )}
      </CardContent>

      <CardActions
        sx={{
          justifyContent: 'space-between',
          px: contentPadding,
          pb: contentPadding,
          pt: 0,
          flexWrap: 'wrap',
          gap: 0.5,
        }}
      >
        <Button
          component="a"
          href={productUrl}
          target="_blank"
          rel="noopener noreferrer"
          size="small"
          startIcon={<OpenInNewIcon />}
          sx={{ textTransform: 'none' }}
        >
          查看
        </Button>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
          <Button
            size="small"
            variant={added ? 'outlined' : 'contained'}
            color={added ? 'success' : 'primary'}
            disabled={adding || added}
            startIcon={
              adding ? (
                <CircularProgress size={14} color="inherit" />
              ) : added ? (
                <CheckIcon />
              ) : (
                <FavoriteBorderIcon />
              )
            }
            onClick={handleAddToWishlist}
            sx={{ textTransform: 'none' }}
            data-listing-id={listingId}
          >
            {adding ? '加入中' : added ? '已加入心愿单' : '加入心愿单'}
          </Button>
          <IconButton
            aria-label="移除"
            onClick={() => onRemove(listingId)}
            size="small"
            sx={{ color: '#d32f2f' }}
          >
            <DeleteIcon />
          </IconButton>
        </Box>
      </CardActions>
    </Card>
  );
};

export default CompareCard;
