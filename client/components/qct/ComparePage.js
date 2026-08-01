import React, { useEffect, useState } from 'react';
import { connect } from 'react-redux';
import { Link } from 'react-router-dom';
import { Alert, Box, Button, Snackbar, Typography } from '@mui/material';
import CompareCard from './CompareCard';
import CompareToolbar from './CompareToolbar';
import { selectSortedTrayItems, selectPrefs, selectSession } from '../../store/qct/selectors';
import { removeFromTray, clearTray, setSort, setDensity } from '../../store/qct/actions';
import { pushTrayItemToWishlist, pushAllTrayToWishlist } from '../../store/qct/wishlist';
import { buildMemo, qctErrorMessage } from '../../store/qct/format';
import { isStorageAvailable } from '../../store/qct/storage';
import { getAllLists } from '../../store/wishlists';

/**
 * 复制文本到剪贴板（clipboard API 不可用时退化 execCommand）。
 * @param {string} text 待复制文本
 * @returns {Promise<void>} 完成即 resolve
 */
const copyText = async (text) => {
  if (navigator.clipboard && navigator.clipboard.writeText) {
    await navigator.clipboard.writeText(text);
    return;
  }
  const ta = document.createElement('textarea');
  ta.value = text;
  document.body.appendChild(ta);
  ta.select();
  try {
    document.execCommand('copy');
  } catch (err) {
    // 忽略：仍以 Snackbar 提示文案为准
  }
  document.body.removeChild(ta);
};

/**
 * 对比页 /questions/compare。
 * 区域（PRD 3.2）：页头 → 工具条 → 卡片栅格 → 页脚（批量加入默认心愿单 + 复制对比备忘）。
 * 心愿单推送走现有 /api/wishlist、/api/gifts 流程；未登录提示 QCT_E003 并链 /login。
 */
const ComparePage = ({
  items,
  prefs,
  session,
  wishlists,
  isLoggedIn,
  removeItem,
  clearAll,
  changeSort,
  changeDensity,
  loadWishlists,
  pushItem,
  pushAll,
}) => {
  const [feedback, setFeedback] = useState({ open: false, message: '', code: '' });

  useEffect(() => {
    if (isLoggedIn) loadWishlists();
  }, [isLoggedIn]);

  const showError = (code) =>
    setFeedback({ open: true, message: qctErrorMessage(code), code });
  const showInfo = (message) =>
    setFeedback({ open: true, message, code: '' });

  const handleAddToWishlist = async (item, listId) => {
    const res = await pushItem(item, listId);
    if (!res.ok) return showError(res.code);
    return res.skipped ? showInfo('该礼物已在心愿单中，已跳过') : showInfo('已加入心愿单');
  };

  const handleBatchPush = async () => {
    const res = await pushAll();
    if (!res.ok) return showError(res.code);
    return showInfo(`已加入 ${res.added} 件，跳过 ${res.skipped} 件（已在心愿单）`);
  };

  const handleCopyMemo = async () => {
    const text = buildMemo({ items }, session);
    await copyText(text);
    console.debug('qct_memo_copy', { count: items.length });
    showInfo('对比备忘已复制');
  };

  return (
    <Box sx={{ padding: '1rem 2rem' }}>
      {!isStorageAvailable() ? (
        <Alert severity="warning" sx={{ marginBottom: '1rem' }}>
          无法持久化到本地，刷新后对比列表可能丢失
        </Alert>
      ) : null}
      <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <div>
          <Typography variant="h4" component="h1">
            礼物对比
          </Typography>
          <Typography variant="body2" color="text.secondary">
            把看中的礼物放进托盘，并排比较后再决定（最多 4 件）。
          </Typography>
        </div>
        <Button
          variant="outlined"
          color="secondary"
          onClick={clearAll}
          disabled={items.length === 0}
        >
          清空对比
        </Button>
      </Box>
      {items.length === 0 ? (
        <Box sx={{ textAlign: 'center', marginTop: '3rem' }}>
          <Typography variant="body1">
            还没有待对比的礼物。回到问卷结果页挑几件吧。
          </Typography>
          <Button
            variant="contained"
            component={Link}
            to="/questions"
            sx={{ marginTop: '1rem', textTransform: 'none' }}
          >
            去完成问卷
          </Button>
        </Box>
      ) : (
        <div>
          <CompareToolbar
            sort={prefs.sort}
            density={prefs.density}
            onSortChange={changeSort}
            onDensityChange={changeDensity}
          />
          <Box sx={{ display: 'flex', flexWrap: 'wrap', marginTop: '1rem' }}>
            {items.map((item) => (
              <CompareCard
                key={String(item.listingId)}
                item={item}
                density={prefs.density}
                wishlists={wishlists}
                isLoggedIn={isLoggedIn}
                onRemove={removeItem}
                onAddToWishlist={handleAddToWishlist}
                onNeedLogin={() => showError('QCT_E003')}
              />
            ))}
          </Box>
          <Box sx={{ display: 'flex', gap: '1rem', marginTop: '1.5rem' }}>
            <Button variant="contained" onClick={handleBatchPush} sx={{ textTransform: 'none' }}>
              批量加入默认心愿单
            </Button>
            <Button variant="outlined" onClick={handleCopyMemo} sx={{ textTransform: 'none' }}>
              复制对比备忘
            </Button>
            <Button
              variant="text"
              component={Link}
              to="/questions/compare/insight"
              sx={{ textTransform: 'none' }}
            >
              查看本次问卷洞察
            </Button>
          </Box>
        </div>
      )}
      <Snackbar
        open={feedback.open}
        autoHideDuration={4000}
        onClose={() => setFeedback({ open: false, message: '', code: '' })}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
      >
        <Alert
          severity={feedback.code ? 'warning' : 'success'}
          onClose={() => setFeedback({ open: false, message: '', code: '' })}
          data-error-code={feedback.code || undefined}
        >
          {feedback.message}
          {feedback.code === 'QCT_E003' ? (
            <Button component={Link} to="/login" size="small" sx={{ marginLeft: '0.5rem' }}>
              去登录
            </Button>
          ) : null}
        </Alert>
      </Snackbar>
    </Box>
  );
};

const mapState = (state) => ({
  items: selectSortedTrayItems(state),
  prefs: selectPrefs(state),
  session: selectSession(state),
  wishlists: state.wishlists || [],
  isLoggedIn: !!state.auth.id,
});

const mapDispatch = (dispatch) => ({
  removeItem: (listingId) => dispatch(removeFromTray(listingId)),
  clearAll: () => dispatch(clearTray()),
  changeSort: (sort) => dispatch(setSort(sort)),
  changeDensity: (density) => dispatch(setDensity(density)),
  loadWishlists: () => dispatch(getAllLists()),
  pushItem: (item, listId) => dispatch(pushTrayItemToWishlist(item, listId)),
  pushAll: () => dispatch(pushAllTrayToWishlist()),
});

export default connect(mapState, mapDispatch)(ComparePage);
