import React from 'react';
import { connect } from 'react-redux';
import { Link } from 'react-router-dom';
import { Badge, IconButton } from '@mui/material';
import CompareArrowsIcon from '@mui/icons-material/CompareArrows';
import { selectTrayCount } from '../../store/qct/selectors';

/**
 * 托盘数量角标入口；计数唯一来源 state.qct.tray.items.length。
 * 数量为 0 时仍可点击进入对比页空态。
 */
const CompareBadge = ({ count }) => (
  <Link to="/questions/compare">
    <IconButton sx={{ margin: 'auto 6px auto 6px' }}>
      <Badge badgeContent={count} color="secondary" max={99}>
        <CompareArrowsIcon sx={{ width: 30, height: 30, color: 'mediumseagreen' }} />
      </Badge>
    </IconButton>
  </Link>
);

const mapState = (state) => ({
  count: selectTrayCount(state),
});

export default connect(mapState)(CompareBadge);
