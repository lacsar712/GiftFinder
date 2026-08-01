import React, { Component } from 'react';
import { connect } from 'react-redux';
import { Link } from 'react-router-dom';
import {
  Container,
  Typography,
  Button,
  Grid,
  Box,
  Alert,
  Snackbar,
  CircularProgress,
} from '@mui/material';
import DeleteSweepIcon from '@mui/icons-material/DeleteSweep';
import FavoriteIcon from '@mui/icons-material/Favorite';
import ContentCopyIcon from '@mui/icons-material/ContentCopy';
import InsightsIcon from '@mui/icons-material/Insights';
import CompareCard from './CompareCard';
import CompareToolbar from './CompareToolbar';
import {
  selectSortedTrayItems,
  selectSort,
  selectDensity,
  selectIsInTray,
  removeFromTray,
  clearTray,
  setSort,
  setDensity,
  copyCompareMemo,
  pushTrayItemToWishlist,
  pushAllToDefaultWishlist,
} from '../../store/qct';
import { storageAvailable } from '../../store/qct/storage';

const ERROR_TEXT = {
  QCT_E003: '登录后才能加入心愿单',
  QCT_E004: '找不到默认心愿单，请到账户页创建一个',
};

/**
 * Comparison tray page bound to `/questions/compare` (PRD 0.3 / 3.2 / 7 M3).
 *
 * M3 adds: per-card "加入心愿单", batch "加入默认心愿单" with success/skip
 * summary, and "复制对比备忘". Successful pushes keep items in the tray
 * (PRD 附录 K).
 */
export class ComparePage extends Component {
  /**
   * @param {object} props React props.
   */
  constructor(props) {
    super(props);
    this.state = {
      pushingAll: false,
      toast: { open: false, severity: 'info', message: '', code: '' },
    };
    this.handleRemove = this.handleRemove.bind(this);
    this.handleClear = this.handleClear.bind(this);
    this.handleSort = this.handleSort.bind(this);
    this.handleDensity = this.handleDensity.bind(this);
    this.handleAddOneToWishlist = this.handleAddOneToWishlist.bind(this);
    this.handlePushAll = this.handlePushAll.bind(this);
    this.handleCopyMemo = this.handleCopyMemo.bind(this);
    this.handleCloseToast = this.handleCloseToast.bind(this);
  }

  /**
   * @param {string|number} listingId Unique listing id.
   * @returns {void}
   */
  handleRemove(listingId) {
    this.props.removeFromTray(listingId);
  }

  /**
   * @returns {void}
   */
  handleClear() {
    this.props.clearTray();
  }

  /**
   * @param {string} sort Next sort value.
   * @returns {void}
   */
  handleSort(sort) {
    this.props.setSort(sort);
  }

  /**
   * @param {string} density Next density value.
   * @returns {void}
   */
  handleDensity(density) {
    this.props.setDensity(density);
  }

  /**
   * Push one tray item to the default wishlist; on QCT_E003 show a toast with a
   * login nudge (PRD 5.6).
   *
   * @param {object} item Tray item.
   * @returns {Promise<{ok: boolean, skipped?: boolean, code?: string}>}
   */
  async handleAddOneToWishlist(item) {
    const result = await this.props.pushTrayItemToWishlist(item);
    if (!result.ok && result.code === 'QCT_E003') {
      this.setState({
        toast: {
          open: true,
          severity: 'warning',
          code: 'QCT_E003',
          message: (
            <span>
              {ERROR_TEXT.QCT_E003}，<Link to="/login" style={{ color: 'inherit', fontWeight: 'bold' }}>去登录</Link>
            </span>
          ),
        },
      });
    } else if (!result.ok) {
      this.setState({
        toast: {
          open: true,
          severity: 'error',
          code: result.code || '',
          message: ERROR_TEXT[result.code] || '加入心愿单失败',
        },
      });
    } else if (result.skipped) {
      this.setState({
        toast: {
          open: true,
          severity: 'info',
          code: '',
          message: '该礼物已在心愿单中，已跳过',
        },
      });
    } else {
      this.setState({
        toast: {
          open: true,
          severity: 'success',
          code: '',
          message: '已加入默认心愿单',
        },
      });
    }
    return result;
  }

  /**
   * @returns {Promise<void>}
   */
  async handlePushAll() {
    if (this.state.pushingAll) return;
    this.setState({ pushingAll: true });
    try {
      const result = await this.props.pushAllToDefaultWishlist(this.props.items);
      if (result.needLogin) {
        this.setState({
          toast: {
            open: true,
            severity: 'warning',
            code: 'QCT_E003',
            message: (
              <span>
                {ERROR_TEXT.QCT_E003}，<Link to="/login" style={{ color: 'inherit', fontWeight: 'bold' }}>去登录</Link>
              </span>
            ),
          },
        });
        return;
      }
      if (result.noDefault) {
        this.setState({
          toast: {
            open: true,
            severity: 'error',
            code: 'QCT_E004',
            message: ERROR_TEXT.QCT_E004,
          },
        });
        return;
      }
      this.setState({
        toast: {
          open: true,
          severity: 'success',
          code: '',
          message: `已加入 ${result.added} 件，跳过已存在 ${result.skipped} 件${
            result.failed ? `，失败 ${result.failed} 件` : ''
          }`,
        },
      });
    } finally {
      this.setState({ pushingAll: false });
    }
  }

  /**
   * @returns {Promise<void>}
   */
  async handleCopyMemo() {
    const result = await this.props.copyCompareMemo();
    this.setState({
      toast: {
        open: true,
        severity: result.ok ? 'success' : 'error',
        code: '',
        message: result.ok ? '对比备忘已复制' : '复制失败，请手动选择文本',
      },
    });
  }

  /**
   * @returns {void}
   */
  handleCloseToast() {
    this.setState({ toast: { open: false, severity: 'info', message: '', code: '' } });
  }

  render() {
    const { items, sort, density, isLoggedIn } = this.props;
    const { pushingAll, toast } = this.state;
    const storageOk = storageAvailable();
    const isEmpty = items.length === 0;
    return (
      <Container maxWidth="lg" sx={{ py: 4 }}>
        <Box
          sx={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            mb: 3,
            flexWrap: 'wrap',
            gap: 2,
          }}
        >
          <Box>
            <Typography variant="h4" component="h1" gutterBottom>
              礼物对比
            </Typography>
            <Typography variant="body2" color="text.secondary">
              最多 4 件，挑出最合适的那一个。
            </Typography>
          </Box>
          <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap' }}>
            <Button
              component={Link}
              to="/questions/compare/insight"
              variant="outlined"
              startIcon={<InsightsIcon />}
              sx={{ textTransform: 'none' }}
            >
              查看洞察
            </Button>
            <Button
              variant="outlined"
              color="error"
              startIcon={<DeleteSweepIcon />}
              onClick={this.handleClear}
              disabled={isEmpty}
              sx={{ textTransform: 'none' }}
            >
              清空对比
            </Button>
          </Box>
        </Box>

        <CompareToolbar
          sort={sort}
          density={density}
          onSortChange={this.handleSort}
          onDensityChange={this.handleDensity}
          disabled={isEmpty}
        />

        {!isEmpty ? (
          <Box sx={{ display: 'flex', gap: 2, mb: 3, flexWrap: 'wrap' }}>
            <Button
              variant="contained"
              color="secondary"
              startIcon={pushingAll ? <CircularProgress size={16} color="inherit" /> : <FavoriteIcon />}
              onClick={this.handlePushAll}
              disabled={pushingAll}
              sx={{ textTransform: 'none' }}
            >
              {pushingAll ? '正在加入…' : '批量加入默认心愿单'}
            </Button>
            <Button
              variant="outlined"
              startIcon={<ContentCopyIcon />}
              onClick={this.handleCopyMemo}
              sx={{ textTransform: 'none' }}
            >
              复制对比备忘
            </Button>
            {!isLoggedIn ? (
              <Typography variant="body2" color="text.secondary" sx={{ alignSelf: 'center' }}>
                未登录也能对比；加入心愿单需先
                <Link to="/login" style={{ marginLeft: 4 }}>登录</Link>。
              </Typography>
            ) : null}
          </Box>
        ) : null}

        {!storageOk ? (
          <Alert severity="warning" sx={{ mb: 3 }}>
            当前浏览器无法持久化到本地，托盘仅在本次会话有效。
          </Alert>
        ) : null}

        {isEmpty ? (
          <Box
            sx={{
              textAlign: 'center',
              py: 8,
              border: '1px dashed',
              borderColor: 'divider',
              borderRadius: 2,
            }}
          >
            <Typography variant="h6" gutterBottom>
              还没有待对比的礼物。
            </Typography>
            <Typography variant="body2" color="text.secondary" paragraph>
              回到问卷结果页挑几件吧。
            </Typography>
            <Button
              component={Link}
              to="/questions"
              variant="contained"
              sx={{ textTransform: 'none' }}
            >
              去问卷结果页
            </Button>
          </Box>
        ) : (
          <Grid container spacing={density === 'compact' ? 2 : 3}>
            {items.map((item) => (
              <Grid
                item
                xs={12}
                sm={6}
                md={density === 'compact' ? 3 : 4}
                lg={density === 'compact' ? 2 : 3}
                key={String(item.listingId)}
              >
                <CompareCard
                  item={item}
                  onRemove={this.handleRemove}
                  onAddToWishlist={this.handleAddOneToWishlist}
                  density={density}
                />
              </Grid>
            ))}
          </Grid>
        )}

        <Snackbar
          open={toast.open}
          autoHideDuration={3500}
          onClose={this.handleCloseToast}
          anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
        >
          <Alert
            onClose={this.handleCloseToast}
            severity={toast.severity}
            variant="filled"
            data-error-code={toast.code}
          >
            {toast.message}
          </Alert>
        </Snackbar>
      </Container>
    );
  }
}

/**
 * @param {object} state Redux state.
 * @returns {{items: Array, sort: string, density: string, isLoggedIn: boolean}} Mapped props.
 */
const mapState = (state) => ({
  items: selectSortedTrayItems(state),
  sort: selectSort(state),
  density: selectDensity(state),
  isLoggedIn: !!(state.auth && state.auth.id),
  isInTray: (listingId) => selectIsInTray(state, listingId),
});

const mapDispatch = {
  removeFromTray,
  clearTray,
  setSort,
  setDensity,
  copyCompareMemo,
  pushTrayItemToWishlist,
  pushAllToDefaultWishlist,
};

export default connect(mapState, mapDispatch)(ComparePage);
