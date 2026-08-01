import React, { useEffect, useState } from "react";
import { connect, useDispatch } from "react-redux";
import {
  Typography,
  Button,
  Container,
  TextField,
  Checkbox,
  FormGroup,
  FormControlLabel,
  FormControl,
  FormLabel,
  Grid,
  Tabs,
  Tab,
  Box,
} from "@mui/material";
import KeyboardArrowRightIcon from "@mui/icons-material/KeyboardArrowRight";
import LockIcon from "@mui/icons-material/Lock";
import GroupsIcon from "@mui/icons-material/Groups";
import PublicIcon from "@mui/icons-material/Public";
import { makeStyles } from "@mui/styles";
import PropTypes from "prop-types";
import { createWishlist } from "../../store/wishlists";

function TabPanel(props) {
  const { children, value, index, ...other } = props;

  return (
    <div
      role="tabpanel"
      hidden={value !== index}
      id={`simple-tabpanel-${index}`}
      aria-labelledby={`simple-tab-${index}`}
      {...other}
    >
      {value === index && <Box sx={{ p: 3 }}>{children}</Box>}
    </div>
  );
}

TabPanel.propTypes = {
  children: PropTypes.node,
  index: PropTypes.number.isRequired,
  value: PropTypes.number.isRequired,
};

function a11yProps(index) {
  return {
    id: `simple-tab-${index}`,
    "aria-controls": `simple-tabpanel-${index}`,
  };
}

const useStyles = makeStyles({
  field: {
    marginTop: 20,
    marginBottom: 20,
    display: "block",
  },
});

const initialState = {
  name: "",
  details: "",
  isPrivate: true,
  isShared: false,
  isPublic: false,
  team8project: false,
  WifeAndHusband: false,
  RocAndRoll: false,
  FullstackAcademyFolks: false,
};

const CreateList = ({ userId, group }) => {
  const [createValues, setCreateValues] = useState(initialState);
  const classes = useStyles();
  const [titleError, setTitleError] = useState(false);
  const [detailsError, setDetailsError] = useState(false);

  const [selectedTab, setSelectedTab] = useState(0);

  const handleTabChange = (event, newValue) => {
    setSelectedTab(newValue);
  };

  const handleChange = (e) => {
    const change = {};
    change[e.target.name] = e.target.value;
    setCreateValues({ ...createValues, ...change });
  };

  const allGroup = group.group;

  const [checkboxState, setCheckboxState] = useState({});

  useEffect(() => {
    setCheckboxState(allGroup.reduce((acc, currentGroup) => {
      const id = currentGroup.id;
      return { ...acc, [id]: false };
    }, {}));
  }, [allGroup]);

  const handleCheckboxChange = (e) => {
    setCheckboxState({...checkboxState, [e.target.name]: e.target.checked});
  };

  const dispatch = useDispatch();
  const handleSubmit = (e) => {
    e.preventDefault();
    let { name, details, isPrivate, isShared, isPublic } = createValues;

    switch (selectedTab) {
      case 0:
        isPrivate = true;
        break;
      case 1:
        isPrivate = false;
        isShared = true;
        break;
      case 2:
        isPrivate = false;
        isShared = true;
        isPublic = true;
        break;
      default:
        return;
    }

    if (!name) {
      setTitleError(!titleError);
    }

    // get the groups' id, for which the user selected in checkbox for sharing
    let sharedGroups = Object.keys(checkboxState).filter(key => checkboxState[key] === true);
    sharedGroups = sharedGroups.map(Number);
    console.log("SHAREDGROUPS", sharedGroups);

    dispatch(
      createWishlist({ ...createValues, isPrivate, isShared, isPublic, userId }, sharedGroups)
    );
    setCreateValues("");
  };

  return (
    <Container maxWidth="md" sx={{ marginTop: "30px" }}>
      <Typography variant="h5" component="h2" gutterBottom>
        创建新清单
      </Typography>

      <form noValidate autoComplete="off" onSubmit={handleSubmit}>
        <TextField
          className={classes.field}
          name="name"
          value={createValues.name ?? ""}
          onChange={handleChange}
          label="清单名称"
          variant="outlined"
          color="secondary"
          fullWidth
          required
          error={titleError}
        />
        <TextField
          className={classes.field}
          name="details"
          value={createValues.details ?? ""}
          onChange={handleChange}
          label="添加备注（可选）"
          variant="outlined"
          color="secondary"
          fullWidth
          error={detailsError}
        />

        <Typography variant="h6" component="h2" gutterBottom>
          谁可以查看此清单？
        </Typography>

        <Grid>
          <Tabs
            value={selectedTab}
            indicatorColor="secondary"
            onChange={handleTabChange}
            aria-label="icon label tabs"
          >
            <Tab
              icon={<LockIcon sx={{ fontSize: "large" }} />}
              label="私密：仅自己"
            />
            <Tab
              icon={<GroupsIcon sx={{ fontSize: "large" }} />}
              label="共享：群组"
            />
            <Tab
              icon={<PublicIcon sx={{ fontSize: "large" }} />}
              label="公开：所有人"
            />
          </Tabs>
        </Grid>
        <TabPanel value={selectedTab} index={0}>
          私密清单仅自己可见。
        </TabPanel>
        <TabPanel value={selectedTab} index={1}>
          <FormControl className={classes.field}>
            <FormLabel>选择要共享的群组</FormLabel>
            <FormGroup>
              {allGroup.map((group, index) => (
                <FormControlLabel
                key={index}
                value={group.name}
                control={
                  <Checkbox
                    checked={checkboxState[group.id]}
                    onChange={handleCheckboxChange}
                    name={group.id.toString()}
                  />
                }
                label={group.name}
              />
              ))}
            </FormGroup>
          </FormControl>
        </TabPanel>
        <TabPanel value={selectedTab} index={2}>
          任何人都可以浏览你的清单，无需账号。适合迎婴/婚礼登记。
        </TabPanel>

        <Button
          type="submit"
          color="secondary"
          variant="contained"
          endIcon={<KeyboardArrowRightIcon />}
        >
          创建
        </Button>
      </form>
    </Container>
  );
};

const mapState = ({ auth, group }) => {
  return {
    userId: auth.id,
    group,
  };
};

const mapDispatch = (dispatch) => {
  return {
    createWishlist: (wishlist) => {
      dispatch(createWishlist(wishlist));
    },
  };
};

export default connect(mapState, mapDispatch)(CreateList);
