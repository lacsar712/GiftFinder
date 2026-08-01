/**
 * ComparePage —— 对比页容器（路由 /questions/compare，PRD 3.2 / 7-M3）。
 * 只连接 selector/dispatch 与 UI；无 localStorage I/O、无 reducer、无排序/超预算/备忘计算。
 */
import React, { useState } from "react";
import { connect } from "react-redux";
import { Link } from "react-router-dom";
import { Box, Typography, Button, Stack, Snackbar } from "@mui/material";
import CompareCard from "./CompareCard";
import CompareToolbar from "./CompareToolbar";
import {
  selectSortedTrayItems,
  selectTrayItems,
  selectPrefs,
  selectSession,
  removeFromTray,
  clearTray,
  setSort,
  setDensity,
  pushItemToWishlist,
  pushTrayToDefaultWishlist,
  QCT_E003,
} from "../../store";
import { buildMemo } from "../../store/qct/format";

const ComparePage = ({
  items,
  rawItems,
  prefs,
  session,
  onRemove,
  onClear,
  onSortChange,
  onDensityChange,
  pushItem,
  pushAll,
  history,
}) => {
  const [snack, setSnack] = useState({ open: false, msg: "", code: "" });

  const notify = (msg, code = "") => setSnack({ open: true, msg, code });
  const closeSnack = () => setSnack((s) => ({ ...s, open: false }));

  /**
   * 处理单条加入心愿单：未登录导向 /login（QCT_E003），否则展示结果（PRD 5.6）。
   * @param {object} item 目标 TrayItem。
   * @returns {Promise<void>}
   */
  const handleAddToWishlist = async (item) => {
    const res = await pushItem(item);
    if (!res.ok && res.code === QCT_E003) {
      notify("登录后才能加入心愿单", QCT_E003);
      if (history) history.push("/login");
      return;
    }
    if (!res.ok) {
      notify("加入心愿单失败", res.code);
      return;
    }
    notify(res.skipped ? "该礼物已在心愿单中" : "已加入心愿单");
  };

  /**
   * 处理批量加入默认心愿单，汇总成功/跳过（PRD US-06 / 附录 F EC-20）。
   * @returns {Promise<void>}
   */
  const handleBatchAdd = async () => {
    const res = await pushAll();
    if (!res.ok && res.code === QCT_E003) {
      notify("登录后才能加入心愿单", QCT_E003);
      if (history) history.push("/login");
      return;
    }
    if (!res.ok) {
      notify("批量加入失败，请稍后再试", res.code);
      return;
    }
    notify(`已加入 ${res.added} 件，跳过 ${res.skipped} 件`);
  };

  /**
   * 复制对比备忘到剪贴板（模板来自 format.buildMemo，PRD 5.7）。
   * @returns {Promise<void>}
   */
  const handleCopyMemo = async () => {
    const memo = buildMemo(rawItems, session);
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(memo);
      } else {
        const ta = document.createElement("textarea");
        ta.value = memo;
        document.body.appendChild(ta);
        ta.select();
        document.execCommand("copy");
        document.body.removeChild(ta);
      }
      console.debug("qct_memo_copy", { count: rawItems.length });
      notify("对比备忘已复制");
    } catch (err) {
      notify("复制失败，请手动复制");
    }
  };

  return (
    <Box sx={{ p: 3 }}>
      <Stack
        direction="row"
        justifyContent="space-between"
        alignItems="center"
        sx={{ mb: 2 }}
      >
        <Box>
          <Typography variant="h4">礼物对比</Typography>
          <Typography variant="body2" color="text.secondary">
            先对比、后决定，最多 4 件。
          </Typography>
        </Box>
        {items.length > 0 && (
          <Button variant="outlined" color="error" onClick={onClear}>
            清空对比
          </Button>
        )}
      </Stack>

      {items.length === 0 ? (
        <Box sx={{ mt: 4 }}>
          <Typography sx={{ mb: 2 }}>
            还没有待对比的礼物。回到问卷结果页挑几件吧。
          </Typography>
          <Button component={Link} to="/questions" variant="contained">
            去问卷
          </Button>
        </Box>
      ) : (
        <>
          <CompareToolbar
            sort={prefs.sort}
            density={prefs.density}
            onSortChange={onSortChange}
            onDensityChange={onDensityChange}
          />
          <Box sx={{ display: "flex", flexWrap: "wrap" }}>
            {items.map((item) => (
              <CompareCard
                key={String(item.listingId)}
                item={item}
                onRemove={onRemove}
                onAddToWishlist={handleAddToWishlist}
                density={prefs.density}
              />
            ))}
          </Box>

          <Stack direction="row" spacing={2} sx={{ mt: 3 }}>
            <Button variant="contained" onClick={handleBatchAdd}>
              批量加入默认心愿单
            </Button>
            <Button variant="outlined" onClick={handleCopyMemo}>
              复制对比备忘
            </Button>
            <Button
              component={Link}
              to="/questions/compare/insight"
              variant="text"
            >
              查看本次洞察
            </Button>
          </Stack>
        </>
      )}

      <Snackbar
        open={snack.open}
        autoHideDuration={4000}
        onClose={closeSnack}
        message={snack.msg}
        data-error-code={snack.code}
      />
    </Box>
  );
};

const mapState = (state) => ({
  items: selectSortedTrayItems(state),
  rawItems: selectTrayItems(state),
  prefs: selectPrefs(state),
  session: selectSession(state),
});

const mapDispatch = (dispatch) => ({
  onRemove: (listingId) => dispatch(removeFromTray(listingId)),
  onClear: () => dispatch(clearTray()),
  onSortChange: (sort) => dispatch(setSort(sort)),
  onDensityChange: (density) => dispatch(setDensity(density)),
  pushItem: (item) => dispatch(pushItemToWishlist(item)),
  pushAll: () => dispatch(pushTrayToDefaultWishlist()),
});

export default connect(mapState, mapDispatch)(ComparePage);
