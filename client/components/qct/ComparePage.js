import React, { Component } from 'react';
import { connect } from 'react-redux';
import { Link } from 'react-router-dom';
import {
  Container,
  Typography,
  Button,
  Grid,
  Box,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Snackbar,
  Alert,
  Divider,
} from '@mui/material';
import DeleteSweepIcon from '@mui/icons-material/DeleteSweep';
import InboxIcon from '@mui/icons-material/Inbox';
import FavoriteIcon from '@mui/icons-material/Favorite';
import ContentCopyIcon from '@mui/icons-material/ContentCopy';
import InsightsIcon from '@mui/icons-material/Insights';
import CompareCard from './CompareCard';
import CompareToolbar from './CompareToolbar';
import {
  selectSortedItems,
  selectDensity,
  removeFromTray,
  clearTray,
  pushItemToWishlist,
  pushAllToDefaultWishlist,
  copyMemo,
  QCT_E003,
  QCT_E004,
} from '../../store/qct';

/**
 * Compare page at `/questions/compare`.
 *
 * Page regions per PRD 3.2 (top → bottom):
 * 1. Header: title + subtitle + clear-all button
 * 2. Toolbar: sort select + density toggle
 * 3. Card grid: image / title / price / over-budget / external link /
 *    add-to-wishlist / remove
 * 4. Footer: batch add to default wishlist + copy comparison memo
 *
 * Empty state links back to `/questions` (PRD 5.5).
 */
class ComparePage extends Component {
  constructor(props) {
    super(props);
    this.state = {
      confirmOpen: false,
      batchBusy: false,
      notice: null,
      noticeSeverity: 'success',
    };
    this.handleRemove = this.handleRemove.bind(this);
    this.handleOpenConfirm = this.handleOpenConfirm.bind(this);
    this.handleCloseConfirm = this.handleCloseConfirm.bind(this);
    this.handleClear = this.handleClear.bind(this);
    this.handleAddToWishlist = this.handleAddToWishlist.bind(this);
    this.handleBatchAdd = this.handleBatchAdd.bind(this);
    this.handleCopyMemo = this.handleCopyMemo.bind(this);
    this.handleCloseNotice = this.handleCloseNotice.bind(this);
  }

  showNotice(message, severity = 'success') {
    this.setState({ notice: message, noticeSeverity: severity });
  }

  /**
   * Remove a single item.
   * @param {string|number} listingId
   */
  handleRemove(listingId) {
    this.props.removeFromTray(listingId);
  }

  handleOpenConfirm() {
    this.setState({ confirmOpen: true });
  }

  handleCloseConfirm() {
    this.setState({ confirmOpen: false });
  }

  handleClear() {
    this.props.clearTray();
    this.setState({ confirmOpen: false });
  }

  /**
   * Push a single tray item to the default wishlist.
   *
   * @param {string|number} listingId
   * @returns {Promise<object>} Result returned by the thunk.
   */
  async handleAddToWishlist(listingId) {
    const result = await this.props.pushItemToWishlist(listingId);
    if (!result.ok) {
      if (result.code === QCT_E003) {
        this.showNotice('登录后才能加入心愿单', 'warning');
      } else if (result.code === QCT_E004) {
        this.showNotice('找不到默认心愿单，请先在账户中创建', 'error');
      } else {
        this.showNotice('加入心愿单失败，请稍后再试', 'error');
      }
    } else if (result.skipped) {
      this.showNotice('该礼物已在心愿单中，已跳过', 'info');
    } else {
      this.showNotice('已加入默认心愿单', 'success');
    }
    return result;
  }

  async handleBatchAdd() {
    if (this.state.batchBusy) return;
    this.setState({ batchBusy: true });
    const result = await this.props.pushAllToDefaultWishlist();
    this.setState({ batchBusy: false });

    if (!result.ok) {
      if (result.code === QCT_E003) {
        this.showNotice('登录后才能加入心愿单', 'warning');
      } else if (result.code === QCT_E004) {
        this.showNotice('找不到默认心愿单，请先在账户中创建', 'error');
      } else {
        this.showNotice('批量加入失败，请稍后再试', 'error');
      }
      return;
    }
    this.showNotice(
      `批量加入完成：成功 ${result.added} 件，跳过 ${result.skipped} 件（已存在）`,
      result.skipped > 0 ? 'info' : 'success'
    );
  }

  handleCopyMemo() {
    const result = this.props.copyMemo();
    if (result.ok) {
      this.showNotice('对比备忘已复制到剪贴板', 'success');
    } else {
      this.showNotice('复制失败，请手动选择文本复制', 'error');
    }
  }

  handleCloseNotice() {
    this.setState({ notice: null });
  }

  render() {
    const { items, density, isLoggedIn } = this.props;
    const { confirmOpen, batchBusy, notice, noticeSeverity } = this.state;
    const isCompact = density === 'compact';
    const hasItems = items.length > 0;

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
            <Typography variant="h4" component="h1" sx={{ fontWeight: 700 }}>
              礼物对比
            </Typography>
            <Typography variant="body1" color="text.secondary">
              最多 4 件礼物，方便你并排比较后再决定。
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
            {hasItems && (
              <Button
                variant="outlined"
                color="error"
                startIcon={<DeleteSweepIcon />}
                onClick={this.handleOpenConfirm}
                sx={{ textTransform: 'none' }}
              >
                清空对比
              </Button>
            )}
          </Box>
        </Box>

        {hasItems && <CompareToolbar />}

        {!hasItems ? (
          <Box
            sx={{
              textAlign: 'center',
              py: 10,
              color: 'text.secondary',
            }}
          >
            <InboxIcon sx={{ fontSize: 64, color: '#ccc', mb: 2 }} />
            <Typography variant="h6" gutterBottom>
              还没有待对比的礼物。
            </Typography>
            <Typography variant="body1" gutterBottom>
              回到问卷结果页挑几件吧。
            </Typography>
            <Button
              component={Link}
              to="/questions"
              variant="contained"
              sx={{ mt: 3, textTransform: 'none' }}
            >
              去问卷
            </Button>
          </Box>
        ) : (
          <>
            <Grid container spacing={isCompact ? 1.5 : 3}>
              {items.map((item) => (
                <Grid item xs={12} sm={6} md={4} lg={3} key={item.listingId}>
                  <CompareCard
                    item={item}
                    onRemove={this.handleRemove}
                    onAddToWishlist={this.handleAddToWishlist}
                    density={density}
                  />
                </Grid>
              ))}
            </Grid>

            <Divider sx={{ my: 4 }} />

            <Box
              sx={{
                display: 'flex',
                gap: 2,
                flexWrap: 'wrap',
                justifyContent: 'center',
              }}
            >
              <Button
                variant="contained"
                color="primary"
                startIcon={<FavoriteIcon />}
                onClick={this.handleBatchAdd}
                disabled={batchBusy}
                sx={{ textTransform: 'none' }}
              >
                {batchBusy ? '加入中...' : '批量加入默认心愿单'}
              </Button>
              <Button
                variant="outlined"
                startIcon={<ContentCopyIcon />}
                onClick={this.handleCopyMemo}
                sx={{ textTransform: 'none' }}
              >
                复制对比备忘
              </Button>
              {!isLoggedIn && (
                <Button
                  component={Link}
                  to="/login"
                  variant="text"
                  sx={{ textTransform: 'none' }}
                >
                  登录后才能加入心愿单
                </Button>
              )}
            </Box>
          </>
        )}

        <Dialog open={confirmOpen} onClose={this.handleCloseConfirm}>
          <DialogTitle>确认清空？</DialogTitle>
          <DialogContent>
            <Typography>将移除对比托盘中的全部礼物，此操作不可撤销。</Typography>
          </DialogContent>
          <DialogActions>
            <Button onClick={this.handleCloseConfirm}>取消</Button>
            <Button color="error" onClick={this.handleClear}>
              清空
            </Button>
          </DialogActions>
        </Dialog>

        <Snackbar
          open={!!notice}
          autoHideDuration={3500}
          onClose={this.handleCloseNotice}
          anchorOrigin={{ vertical: 'top', horizontal: 'center' }}
        >
          <Alert
            onClose={this.handleCloseNotice}
            severity={noticeSeverity}
            variant="filled"
          >
            {notice}
          </Alert>
        </Snackbar>
      </Container>
    );
  }
}

/**
 * @param {object} state - Redux root state.
 * @returns {{ items: Array, density: string, isLoggedIn: boolean }}
 */
const mapStateToProps = (state) => ({
  items: selectSortedItems(state),
  density: selectDensity(state),
  isLoggedIn: !!state.auth.id,
});

/**
 * @param {Function} dispatch - Redux dispatch.
 */
const mapDispatchToProps = (dispatch) => ({
  removeFromTray: (listingId) => dispatch(removeFromTray(listingId)),
  clearTray: () => dispatch(clearTray()),
  pushItemToWishlist: (listingId) => dispatch(pushItemToWishlist(listingId)),
  pushAllToDefaultWishlist: () => dispatch(pushAllToDefaultWishlist()),
  copyMemo: () => dispatch(copyMemo()),
});

export default connect(mapStateToProps, mapDispatchToProps)(ComparePage);
