import React from 'react';
import { connect } from 'react-redux';
import { Link } from 'react-router-dom';
import {
  Container,
  Typography,
  Button,
  Grid,
  Card,
  CardContent,
  Box,
  Paper,
  List,
  ListItem,
  ListItemText,
  Divider,
} from '@mui/material';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import InsightsIcon from '@mui/icons-material/Insights';
import WarningAmberIcon from '@mui/icons-material/WarningAmber';
import {
  selectSession,
  selectSummary,
  selectTrayItems,
  selectHasSession,
  formatSessionList,
  formatPrice,
  QCT_E005,
} from '../../store/qct';

/**
 * A single metric card on the insight page.
 *
 * @param {object} props
 * @param {string} props.label - Metric label.
 * @param {string|number} props.value - Metric value (already formatted).
 * @returns {JSX.Element}
 */
const MetricCard = ({ label, value }) => (
  <Card sx={{ height: '100%', textAlign: 'center' }}>
    <CardContent>
      <Typography variant="h4" sx={{ fontWeight: 700, color: '#4527a0' }}>
        {value}
      </Typography>
      <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
        {label}
      </Typography>
    </CardContent>
  </Card>
);

/**
 * Insight page at `/questions/compare/insight`.
 *
 * Per PRD 3.3:
 * 1. Echo the questionnaire session (budget / person / category).
 * 2. Show metric cards: count, avgPrice, maxPriceTitle, overBudgetCount.
 * 3. List every tray item with title and price.
 * 4. When the session snapshot is missing, show a friendly QCT_E005 state
 *    with a link back to `/questions`.
 *
 * All numbers are computed via selectors/pure functions and formatted as
 * `$x.xx`; empty tray produces 0 / $0.00 rather than NaN.
 *
 * @param {object} props
 * @param {object|null} props.session - Session snapshot.
 * @param {boolean} props.hasSession - Whether a session exists.
 * @param {object} props.summary - Computed summary.
 * @param {Array} props.items - Tray items (insertion order).
 * @returns {JSX.Element}
 */
const InsightPage = ({ session, hasSession, summary, items }) => {
  if (!hasSession) {
    return (
      <Container maxWidth="sm" sx={{ py: 8, textAlign: 'center' }}>
        <WarningAmberIcon sx={{ fontSize: 72, color: '#f57c00', mb: 2 }} />
        <Typography variant="h5" gutterBottom>
          找不到本次问卷快照
        </Typography>
        <Typography variant="body1" color="text.secondary" paragraph data-error-code={QCT_E005}>
          请重新完成问卷后再查看洞察（{QCT_E005}）。
        </Typography>
        <Button
          component={Link}
          to="/questions"
          variant="contained"
          sx={{ mt: 2, textTransform: 'none' }}
        >
          重新开始问卷
        </Button>
      </Container>
    );
  }

  const budgetText =
    session.budget != null ? formatPrice(session.budget) : '$0.00';
  const personText = formatSessionList(session.person);
  const categoryText = formatSessionList(session.category);

  return (
    <Container maxWidth="lg" sx={{ py: 4 }}>
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1 }}>
        <InsightsIcon sx={{ color: '#4527a0' }} />
        <Typography variant="h4" component="h1" sx={{ fontWeight: 700 }}>
          本次问卷洞察
        </Typography>
      </Box>
      <Typography variant="body1" color="text.secondary" sx={{ mb: 3 }}>
        基于你最近一次问卷作答与对比托盘生成的摘要。
      </Typography>

      <Paper sx={{ p: 3, mb: 4 }}>
        <Typography variant="h6" gutterBottom>
          问卷参数
        </Typography>
        <Grid container spacing={2}>
          <Grid item xs={12} sm={4}>
            <Typography variant="body2" color="text.secondary">
              预算
            </Typography>
            <Typography variant="subtitle1" sx={{ fontWeight: 600 }}>
              {budgetText}
            </Typography>
          </Grid>
          <Grid item xs={12} sm={4}>
            <Typography variant="body2" color="text.secondary">
              送礼对象
            </Typography>
            <Typography variant="subtitle1" sx={{ fontWeight: 600 }}>
              {personText}
            </Typography>
          </Grid>
          <Grid item xs={12} sm={4}>
            <Typography variant="body2" color="text.secondary">
              分类
            </Typography>
            <Typography variant="subtitle1" sx={{ fontWeight: 600 }}>
              {categoryText}
            </Typography>
          </Grid>
        </Grid>
      </Paper>

      <Grid container spacing={3} sx={{ mb: 4 }}>
        <Grid item xs={6} md={3}>
          <MetricCard label="托盘条目数" value={summary.count} />
        </Grid>
        <Grid item xs={6} md={3}>
          <MetricCard label="平均价格" value={formatPrice(summary.avgPrice)} />
        </Grid>
        <Grid item xs={6} md={3}>
          <MetricCard
            label="最高价商品"
            value={summary.maxPriceTitle || '—'}
          />
        </Grid>
        <Grid item xs={6} md={3}>
          <MetricCard
            label="超出预算数"
            value={summary.overBudgetCount}
          />
        </Grid>
      </Grid>

      <Paper sx={{ p: 3, mb: 4 }}>
        <Typography variant="h6" gutterBottom>
          托盘条目
        </Typography>
        {items.length === 0 ? (
          <Typography variant="body2" color="text.secondary">
            托盘为空，完成问卷后加入礼物即可在这里看到清单。
          </Typography>
        ) : (
          <List disablePadding>
            {items.map((item, idx) => (
              <React.Fragment key={item.listingId}>
                {idx > 0 && <Divider />}
                <ListItem
                  disableGutters
                  secondaryAction={
                    <Typography
                      variant="body1"
                      sx={{ fontWeight: 600, color: '#333' }}
                    >
                      {formatPrice(item.price)}
                    </Typography>
                  }
                >
                  <ListItemText
                    primary={item.title || '（无标题）'}
                    secondary={
                      item.price > Number(item.sourceBudget)
                        ? `超出预算 ${formatPrice(
                            item.price - Number(item.sourceBudget)
                          )}`
                        : null
                    }
                  />
                </ListItem>
              </React.Fragment>
            ))}
          </List>
        )}
      </Paper>

      <Box sx={{ display: 'flex', gap: 2 }}>
        <Button
          component={Link}
          to="/questions/compare"
          variant="outlined"
          startIcon={<ArrowBackIcon />}
          sx={{ textTransform: 'none' }}
        >
          返回对比页
        </Button>
        <Button
          component={Link}
          to="/questions"
          variant="text"
          sx={{ textTransform: 'none' }}
        >
          重新问卷
        </Button>
      </Box>
    </Container>
  );
};

/**
 * @param {object} state - Redux root state.
 */
const mapStateToProps = (state) => ({
  session: selectSession(state),
  hasSession: selectHasSession(state),
  summary: selectSummary(state),
  items: selectTrayItems(state),
});

export default connect(mapStateToProps)(InsightPage);
