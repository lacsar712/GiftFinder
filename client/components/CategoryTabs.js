import React, { useState } from "react";
import {
  InputLabel,
  MenuItem,
  FormControl,
  FormControlLabel,
  Select,
  Tabs,
  Tab,
  Grid,
  OutlinedInput,
  Box,
  Typography,
  Button,
  Checkbox,
} from "@mui/material";
import {
  WeddingGift,
  Birthday,
  Graduation,
  SmallHearts,
  Mother,
  Valentine,
  Christmas,
} from "./CustomizedIcons";
import FavoriteIcon from "@mui/icons-material/Favorite";
import PersonPinIcon from "@mui/icons-material/PersonPin";

import "./CategoryTabs.css";

export function Category(props) {
  const [selectedTab, setSelectedTab] = React.useState(0);

  function handleChange(event, newValue) {
    props.resetPage()
    setSelectedTab(newValue);
  }

  const [anchorEl, setAnchorEl] = React.useState(null);
  const open = Boolean(anchorEl);
  const handleClick = (event) => {
    setAnchorEl(event.currentTarget);
  };
  const handleClose = () => {
    setAnchorEl(null);
  };

  const tabStyle = {
    fontSize: "0.7rem",
  };

  return (
    <Grid>
      <Tabs
        value={selectedTab}
        indicatorColor="secondary"
        onChange={handleChange}
        aria-label="icon label tabs"
      >
        <Tab
          icon={<WeddingGift sx={{ fontSize: "large" }} />}
          label="纪念日"
          onClick={() => props.handleFilter("anniversary")}
          sx={tabStyle}
        />
        <Tab
          icon={<FavoriteIcon sx={{ fontSize: "large" }} />}
          label="迎婴派对"
          onClick={() => props.handleFilter("baby shower")}
          sx={tabStyle}
        />
        <Tab
          icon={<Birthday sx={{ fontSize: "large" }} />}
          label="生日"
          onClick={() => props.handleFilter("birthday")}
          sx={tabStyle}
        />
        <Tab
          icon={<Graduation sx={{ fontSize: "large" }} />}
          label="毕业"
          onClick={() => props.handleFilter("graduation")}
          sx={tabStyle}
        />
        <Tab
          icon={<SmallHearts sx={{ fontSize: "large" }} />}
          label="婚礼"
          onClick={() => props.handleFilter("wedding")}
          sx={tabStyle}
        />
        <Tab
          icon={<PersonPinIcon sx={{ fontSize: "large" }} />}
          label="父亲节"
          onClick={() => props.handleFilter("father's day")}
          sx={tabStyle}
        />
        <Tab
          icon={<Mother sx={{ fontSize: "large" }} />}
          label="母亲节"
          onClick={() => props.handleFilter("mother's day")}
          sx={tabStyle}
        />
        <Tab
          icon={<Valentine sx={{ fontSize: "large" }} />}
          label="情人节"
          onClick={() => props.handleFilter("valentine's day")}
          sx={tabStyle}
        />
        <Tab
          icon={<Christmas sx={{ fontSize: "large" }} />}
          label="圣诞节"
          onClick={() => props.handleFilter("christmas gift")}
          sx={tabStyle}
        />
      </Tabs>
      {/* <Grid direction="row" display="flex" justifyContent="end">
        <Button
          aria-haspopup="true"
          aria-expanded={open ? "true" : undefined}
          onClick={handleClick}
          sx={{ textDecoration: "underline", textUnderlineOffset: "5px" }}
        >
          SORT/FILTER
        </Button>
      </Grid> */}
    </Grid>
  );
}

export function FilterResults({
  name,
  value,
  onChange,
  disabled,
  onClick,
  handlePrice,
  handleMostViews
}) {
  const [checked, setChecked] = React.useState(false);
  let [sort, setSort] = React.useState('');

  const getSort =(value)=>{
    let sortValue = '';
    switch (value) {
      case "50美元以下":
      default:
        sortValue = '50美元以下'
        break;
      case "50–100美元":
        sortValue = '50–100美元'
        break;
      case "100–250美元":
        sortValue = '100–250美元'
        break;
      case "250美元以上":
        sortValue = '250美元以上'
        break;
     }

     setSort(sortValue);
  }

   const handleChange = (e) => {
    setChecked(e.target.checked);
  };

  return (
    <Grid
      container
      direction="row"
      display="flex"
      justifyContent="end"
      alignItems="center"
    >
      <form>
        <Grid
          container
          direction="row"
          display="flex"
          alignItems="center"
          sx={{ margin: 0, paddingRight: "40px" }}
        >
          <FormControl sx={{ width: "25ch" }}>
            <OutlinedInput
              name={name}
              value={value}
              onChange={onChange}
              placeholder="筛选结果"
            />
          </FormControl>
          <Button variant="contained" disabled={disabled} onClick={onClick}>
            筛选
          </Button>
        </Grid>
      </form>
      <FormControl sx={{ m: 1, minWidth: 120, margin: 0 }}>
        <InputLabel id="priceGroup-label">价格区间</InputLabel>
        <Select
          labelId="priceGroup"
          id="priceGroup"
          label="价格"
          value={sort || ''}
          defaultValue = ""
          onChange={(event) => {
            getSort(event.target.value)
            handlePrice(event.target.value)
          }}
        >
          <MenuItem value="50美元以下">50美元以下</MenuItem>
          <MenuItem value="50–100美元">50–100美元</MenuItem>
          <MenuItem value="100–250美元">100–250美元</MenuItem>
          <MenuItem value="250美元以上">250美元以上</MenuItem>
        </Select>
      </FormControl>
      <FormControlLabel
            label="最多浏览"
            control={
              <Checkbox
                checked={checked}
                onChange={(e) =>{ 
                  handleChange(e);
                  handleMostViews(e)
                  }
                }
              />
            }
            sx={{ marginTop: "8px", marginBottom: "8px", marginLeft: "-3px" }}
        />
    </Grid>
  );
}
