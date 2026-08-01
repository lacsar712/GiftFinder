import React from 'react';
import { connect } from 'react-redux';
import { Link } from 'react-router-dom';
import {
  Container,
  Typography,
  Grid,
  Card,
  CardContent,
  Box,
  Button,
  Alert,
  List,
  ListItem,
  ListItemText,
  Divider,
} from '@mui/material';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import QuizIcon from '@mui/icons-material/Quiz';
import {
  selectSessionSnapshot,
  selectSortedTrayItems,
  selectTraySummary,
} from '../../store/qct';
import { formatPrice } from '../../store/qct/format';

/**
 * Format a person / category value which may be a string or an array.
 *
 * @param {string|string[]|*} value Raw value.
 * @returns {string} Human-readable label.
 */
function formatArrayValue(value) {
  if (Array.isArray(value)) {
    return value.length ? value.join('、') : '未指定';
  }
  if (value === undefined || value === null || value === '') return '未指定';
  return String(value);
}

/**
 * Insight page bound to `/questions/compare/insight` (PRD 0.3 / 3.3 / M4).
 *
 * Shows the questionnaire snapshot (budget/person/category), summary metrics
 * (count/avgPrice/maxPriceTitle/overBudgetCount) and the current tray listing.
 * When the session snapshot is missing it renders a QCT_E005 friendly state
 * that links back to `/questions`.
 *
 * @param {object} props Component props.
 * @param {object|null} props.session Session snapshot.
 * @param {Array} props.items Tray items.
 * @param {object} props.summary Summary from selectTraySummary.
 * @returns {JSX.Element} Page element.
 */
export const InsightPage = ({ session, items, summary }) => {
  if (!session) {
    return (
      <Container maxWidth="md" sx={{ py: 6 }}>
        <Alert
          severity="warning"
          variant="outlined"
          data-error-code="QCT_E005"
          sx={{ mb: 3 }}
        >
          找不到本次问卷快照，请重新完成问卷。
        </Alert>
        <Box sx={{ textAlign: 'center', py: 4 }}>
          <QuizIcon sx={{ fontSize: 64, color: 'text.secondary', mb: 2 }} />
          <Typography variant="h5" gutterBottom>
            还没有问卷洞察数据
          </Typography>
          <Typography variant="body2" color="text.secondary" paragraph>
            完成一次问卷并加入对比后，这里会展示预算、均价、超预算数量等摘要。
          </Typography>
          <Button
            component={Link}
            to="/questions"
            variant="contained"
            sx={{ textTransform: 'none' }}
          >
            去做问卷
          </Button>
        </Box>
      </Container>
    );
  }

  const metrics = [
    { label: '条目数', value: String(summary.count) },
    { label: '平均价格', value: formatPrice(summary.avgPrice) },
    { label: '超预算数量', value: String(summary.overBudgetCount) },
    {
      label: '最高价商品',
      value: summary.maxPriceTitle || '—',
    },
  ];

  return (
    <Container maxWidth="lg" sx={{ py: 4 }}>
      <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 3, flexWrap: 'wrap', gap: 2 }}>
        <Box>
          <Typography variant="h4" component="h1" gutterBottom>
            本次问卷洞察
          </Typography>
          <Typography variant="body2" color="text.secondary">
            基于本次问卷作答与当前对比托盘生成。
          </Typography>
        </Box>
        <Button
          component={Link}
          to="/questions/compare"
          variant="outlined"
          startIcon={<ArrowBackIcon />}
          sx={{ textTransform: 'none' }}
        >
          返回对比页
        </Button>
      </Box>

      <Card variant="outlined" sx={{ mb: 4 }}>
        <CardContent>
          <Typography variant="h6" gutterBottom>
            问卷参数
          </Typography>
          <Grid container spacing={2}>
            <Grid item xs={12} sm={4}>
              <Typography variant="body2" color="text.secondary">
                预算
              </Typography>
              <Typography variant="subtitle1" sx={{ fontWeight: 'bold' }}>
                {formatPrice(session.budget)}
              </Typography>
            </Grid>
            <Grid item xs={12} sm={4}>
              <Typography variant="body2" color="text.secondary">
                送礼对象
              </Typography>
              <Typography variant="subtitle1">
                {formatArrayValue(session.person)}
              </Typography>
            </Grid>
            <Grid item xs={12} sm={4}>
              <Typography variant="body2" color="text.secondary">
                分类
              </Typography>
              <Typography variant="subtitle1">
                {formatArrayValue(session.category)}
              </Typography>
            </Grid>
          </Grid>
        </CardContent>
      </Card>

      <Grid container spacing={2} sx={{ mb: 4 }}>
        {metrics.map((m) => (
          <Grid item xs={6} md={3} key={m.label}>
            <Card variant="outlined" sx={{ height: '100%' }}>
              <CardContent>
                <Typography variant="body2" color="text.secondary" gutterBottom>
                  {m.label}
                </Typography>
                <Typography
                  variant="h6"
                  sx={{
                    fontWeight: 'bold',
                    wordBreak: 'break-word',
                    color: m.label === '超预算数量' && summary.overBudgetCount > 0 ? 'error.main' : 'text.primary',
                  }}
                >
                  {m.value}
                </Typography>
              </CardContent>
            </Card>
          </Grid>
        ))}
      </Grid>

      <Card variant="outlined">
        <CardContent>
          <Typography variant="h6" gutterBottom>
            托盘条目
          </Typography>
          {items.length === 0 ? (
            <Typography variant="body2" color="text.secondary">
              当前托盘为空，回到结果页加入礼物后再来看洞察。
            </Typography>
          ) : (
            <List dense disablePadding>
              {items.map((item, idx) => (
                <React.Fragment key={String(item.listingId)}>
                  {idx > 0 ? <Divider component="li" /> : null}
                  <ListItem
                    secondaryAction={
                      <Typography
                        variant="body2"
                        sx={{
                          fontWeight: 'bold',
                          color:
                            Number(item.price) > Number(item.sourceBudget)
                              ? 'error.main'
                              : 'text.primary',
                        }}
                      >
                        {formatPrice(item.price)}
                      </Typography>
                    }
                  >
                    <ListItemText
                      primary={item.title}
                      secondary={
                        Number(item.price) > Number(item.sourceBudget)
                          ? `超出预算 ${formatPrice(Number(item.price) - Number(item.sourceBudget))}`
                          : null
                      }
                    />
                  </ListItem>
                </React.Fragment>
              ))}
            </List>
          )}
        </CardContent>
      </Card>
    </Container>
  );
};

/**
 * @param {object} state Redux state.
 * @returns {{session: object|null, items: Array, summary: object}} Mapped props.
 */
const mapState = (state) => ({
  session: selectSessionSnapshot(state),
  items: selectSortedTrayItems(state),
  summary: selectTraySummary(state),
});

export default connect(mapState)(InsightPage);
