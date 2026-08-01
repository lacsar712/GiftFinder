import React from "react";
import { Link } from 'react-router-dom';
import Questions from './Questions';

import {
  Button,
  Typography,
  InputBase,
  Grid,
  Paper,
  IconButton,
} from "@mui/material";
import SearchIcon from "@mui/icons-material/Search";

const Welcome = () => {
  const paperStyle = {
    padding: 20,
    height: "auto",
    width: "90%",
    margin: "20px auto",
    backgroundColor: "#2f303a",
    color: "white",
  };

  return (
    <Grid align="center">
      <Paper elevation={3} style={paperStyle}>
        <Typography
          variant="h3"
          sx={{
            fontFamily: "Helvetica",
            fontWeight: "500",
            marginTop: "5px",
            marginBottom: "15px",
          }}
        >
          在为亲人寻找超棒的礼物灵感吗？
        </Typography>
        <Grid>
          <Grid>
            <InputBase
              sx={{ ml: 1, flex: 1, color: "white" }}
              placeholder="搜索礼物灵感"
              inputProps={{ "aria-label": "搜索礼物灵感" }}
            />
            <IconButton
              type="submit"
              sx={{ p: "10px", color: "white" }}
              aria-label="搜索"
            >
              <SearchIcon />
            </IconButton>
          </Grid>
          <Grid>
            <h5>或</h5>
          </Grid>
          <Grid>
            <Button variant="contained" sx={{ backgroundColor: "#DB4437" }}>
              告诉我们更多关于你的信息
            </Button>
          </Grid>
        </Grid>
      </Paper>
    </Grid>
  );
};

export default Welcome;
