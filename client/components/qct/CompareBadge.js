import React from 'react';
import { connect } from 'react-redux';
import { Link } from 'react-router-dom';
import { IconButton, Badge } from '@mui/material';
import CompareArrowsIcon from '@mui/icons-material/CompareArrows';
import { selectTrayCount } from '../../store/qct';

/**
 * Navbar badge that shows the current tray count and links to the compare page.
 *
 * The count is read directly from `state.qct.tray.items.length` via the
 * selector (PRD 3.1) — no parallel counter state is maintained.
 *
 * @param {object} props
 * @param {number} props.count - Number of items in the tray.
 * @returns {JSX.Element}
 */
const CompareBadge = ({ count }) => (
  <Link to="/questions/compare" style={{ textDecoration: 'none' }}>
    <IconButton sx={{ margin: 'auto 6px auto 6px' }} aria-label="对比托盘">
      <Badge
        badgeContent={count}
        color="secondary"
        overlap="rectangular"
        anchorOrigin={{ vertical: 'top', horizontal: 'right' }}
      >
        <CompareArrowsIcon sx={{ width: 30, height: 30, color: 'darkorchid' }} />
      </Badge>
    </IconButton>
  </Link>
);

/**
 * @param {object} state - Redux root state.
 * @returns {{ count: number }}
 */
const mapStateToProps = (state) => ({
  count: selectTrayCount(state),
});

export default connect(mapStateToProps)(CompareBadge);
