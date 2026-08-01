import React, { useState } from "react";
import { useDispatch, connect } from "react-redux";
import { Link } from "react-router-dom";
import { IconButton, Menu, MenuItem, Avatar } from "@mui/material";
import AccountCircleIcon from "@mui/icons-material/AccountCircle";
import { logout } from "../../store";

const AccountMenu = ({ auth, username, firstName }) => {
  const [anchorEl, setAnchorEl] = useState(null);
  const dispatch = useDispatch();

  const open = Boolean(anchorEl);
  const handleClick = (event) => {
    setAnchorEl(event.currentTarget);
  };
  const handleClose = () => {
    setAnchorEl(null);
  };

  const iconButtonMargin = auth.username.length/2 + 3.5 || auth.firstName.length/2 + 3.5

  return (
    <div className='account-menu'>
      <IconButton color="inherit" sx={{ margin: `auto ${iconButtonMargin}px` }} onClick={handleClick}>
        {auth.avatar ? (
          <Avatar
            sx={{ width: 30, height: 30 }}
            alt={auth.username}
            src={auth.avatar}
          />
        ) : (
          <AccountCircleIcon />
        )}
      </IconButton>
      <Menu
        className='user-menu'
        id="user-menu"
        anchorEl={anchorEl}
        open={open}
        onClose={handleClose}
        sx={{ fontFamily: 'Arial'}}
      >
        <Link to="/account">
          <MenuItem onClick={handleClose} color="black">
           {(username || firstName || '').toString().slice(0, 1).toUpperCase() + (username || firstName || '').toString().slice(1)}的资料
          </MenuItem>
        </Link>
        <Link to="/account/wishlist">
          <MenuItem onClick={handleClose} color="black">
            心愿单
          </MenuItem>
        </Link>
        <Link to="/account/group">
          <MenuItem onClick={handleClose} color="black">
            我的群组
          </MenuItem>
        </Link>
        {/* <Link to="/gift/shopping_list">
          <MenuItem onClick={handleClose} color="black">
            Shopping List
          </MenuItem>
        </Link> */}
        {/* <Link to="/gift_center">
          <MenuItem onClick={handleClose} color="black">
            Gift Center
          </MenuItem>
        </Link> */}
        <Link to="/account/notification">
          <MenuItem onClick={handleClose} color="black">
            通知
          </MenuItem>
        </Link>
        <Link to="/login">
          <MenuItem
            onClick={() => {
              handleClose();
              dispatch(logout());
            }}
          >
            退出登录
          </MenuItem>
        </Link>
      </Menu>
    </div>
  );
};

const mapState = ({ auth }) => {
  return { 
    auth,
    username: auth.username,
    firstName: auth.firstName
  };
};

export default connect(mapState)(AccountMenu);
