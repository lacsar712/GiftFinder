/**
 * CompareToolbar —— 对比页工具条（UI 展示组件，PRD 3.2 区域 2 / 5.8 / 5.9）。
 * 排序 Select + 密度切换；仅负责渲染与回调，无业务逻辑/持久化。
 */
import React from "react";
import {
  Stack,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  ToggleButton,
  ToggleButtonGroup,
} from "@mui/material";

/**
 * @param {object} props 组件属性。
 * @param {string} props.sort 当前排序值（priceAsc|priceDesc|newest）。
 * @param {string} props.density 当前密度值（comfortable|compact）。
 * @param {Function} props.onSortChange 排序变更回调，入参新 sort 值。
 * @param {Function} props.onDensityChange 密度变更回调，入参新 density 值。
 * @returns {JSX.Element} 工具条元素。
 */
const CompareToolbar = ({ sort, density, onSortChange, onDensityChange }) => (
  <Stack direction="row" spacing={2} alignItems="center" sx={{ mb: 2 }}>
    <FormControl size="small" sx={{ minWidth: 160 }}>
      <InputLabel id="qct-sort-label">排序</InputLabel>
      <Select
        labelId="qct-sort-label"
        label="排序"
        value={sort}
        onChange={(e) => onSortChange(e.target.value)}
      >
        <MenuItem value="priceAsc">价格从低到高</MenuItem>
        <MenuItem value="priceDesc">价格从高到低</MenuItem>
        <MenuItem value="newest">最近加入</MenuItem>
      </Select>
    </FormControl>

    <ToggleButtonGroup
      size="small"
      exclusive
      value={density}
      onChange={(e, val) => {
        if (val) onDensityChange(val);
      }}
    >
      <ToggleButton value="comfortable">舒适</ToggleButton>
      <ToggleButton value="compact">紧凑</ToggleButton>
    </ToggleButtonGroup>
  </Stack>
);

export default CompareToolbar;
