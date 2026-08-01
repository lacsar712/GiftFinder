import React from 'react';
import { connect } from 'react-redux';
import { Link } from 'react-router-dom';
import { Badge, IconButton, Tooltip } from '@mui/material';
import CompareArrowsIcon from '@mui/icons-material/CompareArrows';
import { selectTrayCount } from '../../store/qct';

/**
 * Navbar badge linking to the comparison page.
 *
 * The count MUST come from `state.qct.tray.items.length` (PRD 3.1) — no
 * parallel counter state is maintained.
 *
 * @param {{count: number}} props Component props.
 * @returns {JSX.Element} Badge icon button.
 */
export const CompareBadge = ({ count }) => (
  <Tooltip title="礼物对比">
    <Link to="/questions/compare" aria-label="礼物对比">
      <IconButton sx={{ margin: 'auto 6px auto 6px' }}>
        <Badge
          badgeContent={count}
          color="secondary"
          overlap="rectangular"
          data-testid="qct-badge"
        >
          <CompareArrowsIcon sx={{ width: 30, height: 30, color: 'darkorchid' }} />
        </Badge>
      </IconButton>
    </Link>
  </Tooltip>
);

/**
 * @param {object} state Redux state.
 * @returns {{count: number}} Mapped props.
 */
const mapState = (state) => ({
  count: selectTrayCount(state),
});

export default connect(mapState)(CompareBadge);
