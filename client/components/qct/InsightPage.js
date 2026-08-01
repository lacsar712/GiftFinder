/**
 * InsightPage —— 会话洞察页（路由 /questions/compare/insight，PRD 3.3 / 7-M4）。
 * 只连接 selector 与 UI；所有指标由纯函数 selector 计算，无 localStorage I/O、无 reducer。
 */
import React from "react";
import { connect } from "react-redux";
import { Link } from "react-router-dom";
import {
  Box,
  Typography,
  Button,
  Stack,
  Card,
  CardContent,
  Grid,
  List,
  ListItem,
  ListItemText,
} from "@mui/material";
import {
  selectTrayItems,
  selectSession,
  selectTraySummary,
} from "../../store";
import { formatUsd } from "../../store/qct/format";

/**
 * 将问卷参数（可能为数组/字符串）渲染为可读文本。
 * @param {*} value budget/person/category 之一。
 * @returns {string} 可读文本，空则「—」。
 */
const readable = (value) => {
  if (Array.isArray(value)) return value.length ? value.join("、") : "—";
  if (value === null || value === undefined || value === "") return "—";
  return String(value);
};

const MetricCard = ({ label, value }) => (
  <Card variant="outlined">
    <CardContent>
      <Typography variant="body2" color="text.secondary">
        {label}
      </Typography>
      <Typography variant="h5">{value}</Typography>
    </CardContent>
  </Card>
);

const InsightPage = ({ items, session, summary }) => {
  // session 缺失：友好态 + QCT_E005 + 链回 /questions（PRD 3.3 / 5 / 13）
  if (!session) {
    return (
      <Box sx={{ p: 3 }} data-error-code="QCT_E005">
        <Typography variant="h4" sx={{ mb: 2 }}>
          本次问卷洞察
        </Typography>
        <Typography sx={{ mb: 2 }}>
          找不到本次问卷快照，请重新完成问卷。
        </Typography>
        <Button component={Link} to="/questions" variant="contained">
          回到问卷
        </Button>
      </Box>
    );
  }

  return (
    <Box sx={{ p: 3 }}>
      <Typography variant="h4" sx={{ mb: 2 }}>
        本次问卷洞察
      </Typography>

      {/* 参数回显（PRD 3.3-1） */}
      <Card variant="outlined" sx={{ mb: 3 }}>
        <CardContent>
          <Typography variant="subtitle1" gutterBottom>
            本次问卷参数
          </Typography>
          <Typography>预算：{formatUsd(session.budget)}</Typography>
          <Typography>对象：{readable(session.person)}</Typography>
          <Typography>分类：{readable(session.category)}</Typography>
        </CardContent>
      </Card>

      {/* 指标卡（PRD 3.3-2 / 第 10 章） */}
      <Grid container spacing={2} sx={{ mb: 3 }}>
        <Grid item xs={6} sm={3}>
          <MetricCard label="条目数" value={summary.count} />
        </Grid>
        <Grid item xs={6} sm={3}>
          <MetricCard label="平均价格" value={formatUsd(summary.avgPrice)} />
        </Grid>
        <Grid item xs={6} sm={3}>
          <MetricCard
            label="最高价商品"
            value={summary.maxPriceTitle || "—"}
          />
        </Grid>
        <Grid item xs={6} sm={3}>
          <MetricCard label="超预算数" value={summary.overBudgetCount} />
        </Grid>
      </Grid>

      {/* 条目列表（PRD 3.3-3） */}
      <Typography variant="subtitle1" gutterBottom>
        托盘条目
      </Typography>
      {items.length === 0 ? (
        <Typography color="text.secondary" sx={{ mb: 2 }}>
          托盘暂无条目。
        </Typography>
      ) : (
        <List dense>
          {items.map((it) => (
            <ListItem key={String(it.listingId)} divider>
              <ListItemText
                primary={it.title}
                secondary={formatUsd(it.price)}
              />
            </ListItem>
          ))}
        </List>
      )}

      <Stack direction="row" spacing={2} sx={{ mt: 3 }}>
        <Button component={Link} to="/questions/compare" variant="outlined">
          返回对比
        </Button>
        <Button component={Link} to="/questions" variant="text">
          回到问卷
        </Button>
      </Stack>
    </Box>
  );
};

const mapState = (state) => ({
  items: selectTrayItems(state),
  session: selectSession(state),
  summary: selectTraySummary(state),
});

export default connect(mapState)(InsightPage);
