import React, { Component } from "react";
import { Link } from "react-router-dom";
import {
  Container,
  Typography,
  List,
  ListItem,
  ListItemText,
  Button,
} from "@mui/material";
import AddIcon from "@mui/icons-material/Add";
import DeleteIcon from "@mui/icons-material/Delete";


const WishlistMenu = () => {
  const subWishList = [
    {
      name: "生日",
      listId: "1",
      get url() {
        return `/account/wishlist/${this.name}`;
      },
    },
    {
      name: "旅行",
      listId: "2",
      get url() {
        return `/account/wishlist/${this.name}`;
      },
    },
    {
      name: "毕业",
      listId: "3",
      get url() {
        return `/account/wishlist/${this.name}`;
      },
    },
  ];

  return (
    <Container maxWidth="sm" sx={{marginTop: "30px"}}>
      <Typography variant="h6" component="h2" gutterBottom>
        你有 {subWishList.length} 个可用心愿单：
      </Typography>
      <List>
        {subWishList.map((item, index) => (
          <Link to={item.url} key={index}>
            <ListItem>
              <ListItemText primary={item.name} />
              <Button
                variant="contained"
                startIcon={<DeleteIcon />}
                color="error"
              >
删除
            </Button>
            </ListItem>
          </Link>
        ))}
      </List>
      <Button variant="contained" startIcon={<AddIcon />}>
        添加新清单
      </Button>
    </Container>
  );
};



export default WishlistMenu;
