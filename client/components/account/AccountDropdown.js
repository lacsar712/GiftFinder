import React, { useState } from "react";
import { useDispatch, connect } from "react-redux";
import { Link } from "react-router-dom";
import { IconButton, Menu, MenuItem, Avatar } from "@mui/material";
import AccountCircleIcon from "@mui/icons-material/AccountCircle";
import { logout } from "../../store";

const AccountDropdown = ({ auth, username, firstName }) => {
  const [anchorEl, setAnchorEl] = useState(null);
  const dispatch = useDispatch();

  const open = Boolean(anchorEl);
  const handleClick = (event) => {
    setAnchorEl(event.currentTarget);
  };
  const handleClose = () => {
    setAnchorEl(null);
  };

  return (
    <div className='account-menu'>
      <IconButton onClick={handleClick} disableRipple sx={{ padding: 0, fontSize: '12px', borderRadius: 0, textDecoration: 'underline', textTransform: 'uppercase', margin: 'auto'}}>
        你好，{ username || firstName}
      </IconButton>
      <Menu
        className='user-menu'
        id="user-menu"
        anchorEl={anchorEl}
        open={open}
        onClose={handleClose}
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

export default connect(mapState)(AccountDropdown);
