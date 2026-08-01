import React from 'react';
import { connect } from 'react-redux';
import { Link } from 'react-router-dom';
import { Alert, Box, Button, Card, CardContent, Grid, Typography } from '@mui/material';
import {
  selectSession,
  selectTrayItems,
  selectTraySummary,
} from '../../store/qct/selectors';
import { formatPrice, formatAnswerValue, qctErrorMessage } from '../../store/qct/format';

/**
 * 洞察页 /questions/compare/insight（PRD 3.3 / M4）。
 * 回显 session 问卷参数；展示 count/avgPrice/maxPriceTitle/overBudgetCount；
 * 列出托盘标题与价格。session 缺失时展示 QCT_E005 友好态并链回 /questions。
 */
const InsightPage = ({ session, items, summary }) => {
  if (!session) {
    return (
      <Box sx={{ padding: '2rem', textAlign: 'center' }}>
        <Alert
          severity="info"
          data-error-code="QCT_E005"
          sx={{ maxWidth: 480, margin: '0 auto' }}
        >
          {qctErrorMessage('QCT_E005')}
        </Alert>
        <Button
          variant="contained"
          component={Link}
          to="/questions"
          sx={{ marginTop: '1rem', textTransform: 'none' }}
        >
          去完成问卷
        </Button>
      </Box>
    );
  }

  const metrics = [
    { label: '对比件数', value: summary.count },
    { label: '平均价格', value: formatPrice(summary.avgPrice) },
    { label: '最高价礼物', value: summary.maxPriceTitle || '—' },
    { label: '超预算件数', value: summary.overBudgetCount },
  ];

  return (
    <Box sx={{ padding: '1rem 2rem' }}>
      <Typography variant="h4" component="h1">
        本次问卷洞察
      </Typography>
      <Typography variant="body1" sx={{ marginTop: '0.5rem' }}>
        预算：{formatPrice(session.budget)}　对象：{formatAnswerValue(session.person)}　分类：
        {formatAnswerValue(session.category)}
      </Typography>
      <Grid container spacing={2} sx={{ marginTop: '0.5rem' }}>
        {metrics.map((m) => (
          <Grid item key={m.label}>
            <Card variant="outlined" sx={{ minWidth: 150 }}>
              <CardContent>
                <Typography variant="body2" color="text.secondary">
                  {m.label}
                </Typography>
                <Typography variant="h6" component="div">
                  {m.value}
                </Typography>
              </CardContent>
            </Card>
          </Grid>
        ))}
      </Grid>
      <Box sx={{ marginTop: '1.5rem' }}>
        <Typography variant="h6" component="h2">
          托盘条目
        </Typography>
        {items.length === 0 ? (
          <Typography variant="body2" color="text.secondary" sx={{ marginTop: '0.5rem' }}>
            托盘为空，还没有可统计的礼物。
          </Typography>
        ) : (
          <ul>
            {items.map((item) => (
              <li key={String(item.listingId)}>
                {item.title} — {formatPrice(item.price)}
              </li>
            ))}
          </ul>
        )}
      </Box>
      <Button
        variant="outlined"
        component={Link}
        to="/questions/compare"
        sx={{ marginTop: '1rem', textTransform: 'none' }}
      >
        返回礼物对比
      </Button>
    </Box>
  );
};

const mapState = (state) => ({
  session: selectSession(state),
  items: selectTrayItems(state),
  summary: selectTraySummary(state),
});

export default connect(mapState)(InsightPage);
