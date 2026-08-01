/**
 * CompareBadge —— 对比托盘入口角标（UI 展示组件，PRD 3.1）。
 * 数量严格读取 state.qct.tray.items.length，不另造平行计数。
 */
import React from "react";
import { connect } from "react-redux";
import { Link } from "react-router-dom";
import { IconButton, Badge } from "@mui/material";
import CompareArrowsIcon from "@mui/icons-material/CompareArrows";
import { selectTrayCount } from "../../store";

const CompareBadge = ({ count }) => (
  <Link to="/questions/compare" data-testid="qct-compare-badge">
    <IconButton sx={{ margin: "auto 6px auto 6px" }}>
      <Badge badgeContent={count} color="secondary" showZero>
        <CompareArrowsIcon sx={{ width: 30, height: 30, color: "orange" }} />
      </Badge>
    </IconButton>
  </Link>
);

const mapState = (state) => ({ count: selectTrayCount(state) });

export default connect(mapState)(CompareBadge);
