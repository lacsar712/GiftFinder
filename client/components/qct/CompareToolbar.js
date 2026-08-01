import React from 'react';
import { connect } from 'react-redux';
import {
  Box,
  Select,
  MenuItem,
  InputLabel,
  FormControl,
  ToggleButtonGroup,
  ToggleButton,
  Typography,
} from '@mui/material';
import ViewModuleIcon from '@mui/icons-material/ViewModule';
import ViewStreamIcon from '@mui/icons-material/ViewStream';
import { selectSort, selectDensity, changeSort, changeDensity } from '../../store/qct';

/**
 * Toolbar above the compare card grid.
 *
 * Contains the sort selector (`priceAsc|priceDesc|newest`) and the density
 * toggle (`comfortable|compact`).  All values are read from / written to
 * Redux via prefs thunks — no local storage I/O lives here (PRD 0.9).
 *
 * @param {object} props
 * @param {string} props.sort - Current sort key.
 * @param {string} props.density - Current density key.
 * @param {Function} props.onSortChange - Called with new sort key.
 * @param {Function} props.onDensityChange - Called with new density key.
 * @returns {JSX.Element}
 */
const CompareToolbar = ({ sort, density, onSortChange, onDensityChange }) => {
  return (
    <Box
      sx={{
        display: 'flex',
        alignItems: 'center',
        gap: 2,
        mb: 3,
        flexWrap: 'wrap',
        p: 2,
        bgcolor: '#fafafa',
        borderRadius: 1,
        border: '1px solid #eee',
      }}
    >
      <FormControl size="small" sx={{ minWidth: 160 }}>
        <InputLabel id="qct-sort-label">排序方式</InputLabel>
        <Select
          labelId="qct-sort-label"
          value={sort}
          label="排序方式"
          onChange={(e) => onSortChange(e.target.value)}
          sx={{ textTransform: 'none' }}
        >
          <MenuItem value="newest">最新加入</MenuItem>
          <MenuItem value="priceAsc">价格从低到高</MenuItem>
          <MenuItem value="priceDesc">价格从高到低</MenuItem>
        </Select>
      </FormControl>

      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
        <Typography variant="body2" color="text.secondary">
          密度：
        </Typography>
        <ToggleButtonGroup
          value={density}
          exclusive
          onChange={(e, val) => {
            if (val) onDensityChange(val);
          }}
          size="small"
        >
          <ToggleButton value="comfortable" aria-label="舒适密度">
            <ViewModuleIcon sx={{ mr: 0.5 }} />
            舒适
          </ToggleButton>
          <ToggleButton value="compact" aria-label="紧凑密度">
            <ViewStreamIcon sx={{ mr: 0.5 }} />
            紧凑
          </ToggleButton>
        </ToggleButtonGroup>
      </Box>
    </Box>
  );
};

/**
 * @param {object} state - Redux root state.
 * @returns {{ sort: string, density: string }}
 */
const mapStateToProps = (state) => ({
  sort: selectSort(state),
  density: selectDensity(state),
});

/**
 * @param {Function} dispatch - Redux dispatch.
 */
const mapDispatchToProps = (dispatch) => ({
  onSortChange: (sort) => dispatch(changeSort(sort)),
  onDensityChange: (density) => dispatch(changeDensity(density)),
});

export default connect(mapStateToProps, mapDispatchToProps)(CompareToolbar);
