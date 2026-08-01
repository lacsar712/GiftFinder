import React from 'react';
import { Box, MenuItem, Select, FormControl, InputLabel, ToggleButtonGroup, ToggleButton, Typography } from '@mui/material';
import ViewComfyIcon from '@mui/icons-material/ViewComfy';
import DensitySmallIcon from '@mui/icons-material/DensitySmall';

/**
 * Presentational toolbar for the compare page (PRD 3.2 / 5.8 / 5.9).
 *
 * Sort options: `priceAsc` | `priceDesc` | `newest`.
 * Density options: `comfortable` | `compact`.
 * Business state is injected via props; this file does not dispatch.
 *
 * @param {object} props Component props.
 * @param {string} props.sort Active sort value.
 * @param {string} props.density Active density value.
 * @param {(sort: string) => void} props.onSortChange Sort change handler.
 * @param {(density: string) => void} props.onDensityChange Density change handler.
 * @param {boolean} [props.disabled] Disable controls when tray is empty.
 * @returns {JSX.Element} Toolbar element.
 */
const CompareToolbar = ({ sort, density, onSortChange, onDensityChange, disabled }) => {
  /**
   * @param {object} event MUI event.
   * @returns {void}
   */
  const handleSort = (event) => {
    onSortChange(event.target.value);
  };

  /**
   * @param {object} _event MUI event (unused).
   * @param {string} nextValue Next density.
   * @returns {void}
   */
  const handleDensity = (_event, nextValue) => {
    if (nextValue) onDensityChange(nextValue);
  };

  return (
    <Box
      sx={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        gap: 2,
        flexWrap: 'wrap',
        mb: 3,
        p: 2,
        border: '1px solid',
        borderColor: 'divider',
        borderRadius: 2,
        bgcolor: 'grey.50',
      }}
    >
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, flexWrap: 'wrap' }}>
        <Typography variant="body2" color="text.secondary">
          排序
        </Typography>
        <FormControl size="small" sx={{ minWidth: 160 }} disabled={disabled}>
          <InputLabel id="qct-sort-label">排序方式</InputLabel>
          <Select
            labelId="qct-sort-label"
            id="qct-sort"
            value={sort}
            label="排序方式"
            onChange={handleSort}
          >
            <MenuItem value="newest">最新加入</MenuItem>
            <MenuItem value="priceAsc">价格从低到高</MenuItem>
            <MenuItem value="priceDesc">价格从高到低</MenuItem>
          </Select>
        </FormControl>
      </Box>
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, flexWrap: 'wrap' }}>
        <Typography variant="body2" color="text.secondary">
          密度
        </Typography>
        <ToggleButtonGroup
          value={density}
          exclusive
          onChange={handleDensity}
          size="small"
          disabled={disabled}
          aria-label="卡片密度"
        >
          <ToggleButton value="comfortable" aria-label="舒适密度">
            <ViewComfyIcon sx={{ mr: 0.5 }} /> 舒适
          </ToggleButton>
          <ToggleButton value="compact" aria-label="紧凑密度">
            <DensitySmallIcon sx={{ mr: 0.5 }} /> 紧凑
          </ToggleButton>
        </ToggleButtonGroup>
      </Box>
    </Box>
  );
};

export default CompareToolbar;
