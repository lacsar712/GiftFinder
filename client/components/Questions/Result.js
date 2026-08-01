import React, { Component } from 'react';
import { connect } from 'react-redux';
import { Link } from 'react-router-dom';
import Navigation from './components/Navigation'
import RestartAltIcon from '@mui/icons-material/RestartAlt';
import { Button, Card, Alert, Snackbar } from '@mui/material';
import CardMedia from '@mui/material/CardMedia';
import { resetState } from '../../store/questions';
import {
  addToTray,
  saveSessionSnapshot,
  selectIsInTray,
  selectTrayCount,
  QCT_E001,
  QCT_E002,
  formatPrice,
} from '../../store/qct';

/**
 * Map an Etsy result record to the raw shape expected by `addToTray`.
 *
 * @param {object} result - Raw Etsy listing object.
 * @returns {object} Candidate tray input.
 */
function mapEtsyResultToTrayInput(result) {
  return {
    listingId: result.id != null ? result.id : result.listing_id,
    title: result.title || '',
    price: result.price,
    imageUrl: (result.MainImage && result.MainImage.url_fullxfull) || '',
    productUrl: result.url || '',
  };
}

class Result extends Component {
    constructor(props) {
        super(props)
        this.state = {
            categoryData: [],
            selectedBudget: props.state.questions.budget,
            selectedCategory: props.state.questions.category,
            selectedPerson: props.state.questions.person,
            errorMsg: null,
            errorCode: null,
        }
        this.findFinalProductNames = this.findFinalProductNames.bind(this)
        this.handleAddToCompare = this.handleAddToCompare.bind(this)
        this.handleCloseError = this.handleCloseError.bind(this)
    }

    componentDidMount() {
        const { selectedCategory, selectedPerson, selectedBudget } = this.state

        this.props.saveSessionSnapshot({
          budget: selectedBudget,
          person: selectedPerson,
          category: selectedCategory,
          resultPath: this.props.location.pathname,
        });

        if (this.props.location.pathname.includes(selectedCategory)) {
            const maxBudget = selectedBudget.toString().slice(0,2).padEnd(5, '.00')
            const minBudget = (selectedBudget - 10).toString().slice(0,2).padEnd(5, '.00')

            fetch(
                `https://api.allorigins.win/raw?url=${encodeURIComponent(`https://openapi.etsy.com/v2/listings/active?
                keywords=${
                    selectedCategory.length !== 0 ? selectedCategory
                    : selectedPerson.length !== 0 ? selectedPerson
                    : 'random' }
                &max_price=${maxBudget}
                &min_price=${minBudget}
                &includes=MainImage&fields=description,materials,price,state,tags,taxonomy_id,taxonomy_path,title,url,who_made,&limit=8&offset=${Math.floor(Math.random() * 1000 || 100 | 10 | 1)}&api_key=igx6b90unhkjik68jacmq0jc`
                )}`
            )
                .then((res) => res.json())
                .then((data) => {
                    this.setState({ categoryData: data })
                    console.log(data, 'data')
            });
        }
    }

    /**
     * Handle click on "加入对比" for a single result.
     *
     * Delegates all validation / deduplication / persistence to the thunk;
     * only the visible error message lives in component state.
     *
     * @param {object} result - Raw Etsy result.
     */
    handleAddToCompare(result) {
      const raw = mapEtsyResultToTrayInput(result);
      const { selectedBudget, selectedPerson, selectedCategory } = this.state;
      const outcome = this.props.addToTray(
        raw,
        selectedBudget,
        selectedPerson,
        selectedCategory
      );

      if (!outcome.ok) {
        let message = '加入对比失败';
        if (outcome.code === QCT_E001) {
          message = '该礼物已在对比托盘中';
        } else if (outcome.code === QCT_E002) {
          message = '对比托盘最多 4 件，请先移除后再添加';
        }
        this.setState({ errorMsg: message, errorCode: outcome.code });
      } else {
        this.setState({ errorMsg: null, errorCode: null });
      }
    }

    handleCloseError() {
      this.setState({ errorMsg: null, errorCode: null });
    }

    findFinalProductNames() {
        const { results } = this.state.categoryData
        if (!results) return null;
        const productName = results?.map((result) => {
            const image = (result.MainImage && result.MainImage.url_fullxfull) || ''
            const listingId = result.id != null ? result.id : result.listing_id;
            const isInTray = this.props.isInTray(listingId);
            return (
                <div key={result.id} style={{ marginBottom: '1.5rem' }}>
                    <Card varient='outlined'>
                        <CardMedia
                            component='img'
                            height='300px'
                            width='auto'
                            image={`${image}`}
                        />
                    </Card>
                    <li>
                        <a href={`${result.url}`} target="_blank" rel="noopener noreferrer">{result.title}</a>
                    </li>
                    <li>
                        {formatPrice(result.price)}
                    </li>
                    <li style={{ marginTop: '0.5rem' }}>
                      <Button
                        variant={isInTray ? 'outlined' : 'contained'}
                        size="small"
                        disabled={isInTray}
                        onClick={() => this.handleAddToCompare(result)}
                        sx={{ textTransform: 'none' }}
                        data-listing-id={listingId}
                      >
                        {isInTray ? '已在对比' : '加入对比'}
                      </Button>
                    </li>
                </div>
            )
        })
        return productName
    }

    render() {
        const { findFinalProductNames } = this;
        const { errorMsg, errorCode } = this.state;
        return (
            <div>
                <h1 className='questionsH1'>你的个性化礼物推荐：</h1>
                <div className='results-div'>
                    {findFinalProductNames()}
                </div>
                <div className='startOverBtn'>
                <Button variant="outlined" sx={{ fontSize: '20px', textTransform: 'none', padding: '.5rem .5rem .5rem 1rem', color: 'black'}}>
                    <Navigation text="重新开始" to='/questions' click={() => this.props.resetState()} />
                    <RestartAltIcon  sx={{margin: 'auto auto auto 5px'}}fontSize="medium" color='secondary' />
                </Button>
                </div>

                <Snackbar
                  open={!!errorMsg}
                  autoHideDuration={3500}
                  onClose={this.handleCloseError}
                  anchorOrigin={{ vertical: 'top', horizontal: 'center' }}
                >
                  <Alert
                    onClose={this.handleCloseError}
                    severity="warning"
                    variant="filled"
                    data-error-code={errorCode}
                  >
                    {errorMsg}
                  </Alert>
                </Snackbar>
            </div>
        )
    }
}



/**
 * @param {object} state - Redux root state.
 * @param {object} ownProps - Component props.
 */
const mapState = (state) => {
    return {
        state,
        trayCount: selectTrayCount(state),
        isInTray: (listingId) => selectIsInTray(state, listingId),
    }
}

/**
 * @param {Function} dispatch - Redux dispatch.
 */
const mapDispatch = (dispatch) => {
    return {
        resetState: () => dispatch(resetState()),
        addToTray: (raw, budget, person, category) =>
          dispatch(addToTray(raw, budget, person, category)),
        saveSessionSnapshot: (snapshot) =>
          dispatch(saveSessionSnapshot(snapshot)),
    }
}

export default connect(mapState, mapDispatch)(Result)
