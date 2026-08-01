import React from 'react';
import {
  Box,
  FormControl,
  InputLabel,
  MenuItem,
  Select,
  ToggleButton,
  ToggleButtonGroup,
} from '@mui/material';

/**
 * 对比页工具条（纯展示组件）：排序 Select + 密度切换。
 * 排序/密度的计算与持久化均在 store/qct 内完成。
 */
const CompareToolbar = ({ sort, density, onSortChange, onDensityChange }) => (
  <Box sx={{ display: 'flex', alignItems: 'center', gap: '1rem', marginTop: '1rem' }}>
    <FormControl size="small" sx={{ minWidth: 160 }}>
      <InputLabel id="qct-sort-label">排序</InputLabel>
      <Select
        labelId="qct-sort-label"
        label="排序"
        value={sort}
        onChange={(e) => onSortChange(e.target.value)}
      >
        <MenuItem value="newest">最新加入</MenuItem>
        <MenuItem value="priceAsc">价格从低到高</MenuItem>
        <MenuItem value="priceDesc">价格从高到低</MenuItem>
      </Select>
    </FormControl>
    <ToggleButtonGroup
      size="small"
      exclusive
      value={density}
      onChange={(e, value) => value && onDensityChange(value)}
      aria-label="密度"
    >
      <ToggleButton value="comfortable">舒适</ToggleButton>
      <ToggleButton value="compact">紧凑</ToggleButton>
    </ToggleButtonGroup>
  </Box>
);

export default CompareToolbar;
