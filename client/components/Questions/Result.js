import React, { Component } from 'react';
import { connect } from 'react-redux';
import Navigation from './components/Navigation'
import RestartAltIcon from '@mui/icons-material/RestartAlt';
import { Button, Card, CardMedia, Alert, Snackbar } from '@mui/material';
import { resetState } from '../../store/questions';
import {
  addToTray,
  ensureSession,
  selectIsInTray,
  selectTrayCount,
} from '../../store/qct';
import { formatPrice } from '../../store/qct/format';

const ERROR_TEXT = {
  QCT_E001: '该礼物已在对比托盘中',
  QCT_E002: '对比托盘最多 4 件，请先移除后再添加',
  QCT_E006: '价格字段无法解析为数字',
};

class Result extends Component {
    constructor(props) {
        super(props)
        this.state = {
            categoryData: [],
            selectedBudget: props.questions.budget,
            selectedCategory: props.questions.category,
            selectedPerson: props.questions.person,
            toast: { open: false, message: '', code: '' },
        }
        this.findFinalProductNames = this.findFinalProductNames.bind(this)
        this.handleAddToTray = this.handleAddToTray.bind(this)
        this.handleCloseToast = this.handleCloseToast.bind(this)
    }

    componentDidMount() {
        // PRD 7 M1 / 4.3: write session snapshot on result page entry.
        this.props.ensureSession({ force: true });

        const { selectedCategory, selectedPerson, selectedBudget } = this.state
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

    handleAddToTray(result) {
        const outcome = this.props.addToTray(result);
        if (!outcome.ok) {
            this.setState({
                toast: {
                    open: true,
                    code: outcome.code,
                    message: ERROR_TEXT[outcome.code] || '加入对比失败',
                },
            });
        }
    }

    handleCloseToast() {
        this.setState({ toast: { open: false, message: '', code: '' } });
    }

    findFinalProductNames() {
        const { results } = this.state.categoryData || {}
        if (!results || !Array.isArray(results)) return null;
        const productName = results.map((result) => {
            const image =
                result.MainImage &&
                (result.MainImage.url_fullxfull || result.MainImage.url_170x135);
            const listingId = result.listing_id !== undefined ? result.listing_id : result.id;
            const inTray = this.props.isInTray(listingId);
            return (
                <div key={listingId} style={{ marginBottom: '1.25rem' }}>
                    <Card varient='outlined'>
                        {image ? (
                            <CardMedia
                                component='img'
                                height='300px'
                                width='auto'
                                image={`${image}`}
                            />
                        ) : null}
                    </Card>
                    <li>
                        <a href={`${result.url}`} target="_blank" rel="noopener noreferrer">{result.title}</a>
                    </li>
                    <li>
                        {formatPrice(result.price)}
                    </li>
                    <li>
                        <Button
                            variant={inTray ? 'outlined' : 'contained'}
                            size="small"
                            disabled={inTray}
                            onClick={() => this.handleAddToTray(result)}
                            sx={{ mt: 1, textTransform: 'none' }}
                            data-listing-id={String(listingId)}
                        >
                            {inTray ? '已在对比' : '加入对比'}
                        </Button>
                    </li>
                </div>
            )
        })
        return productName
    }

    render() {
        const { findFinalProductNames } = this;
        const { toast } = this.state;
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
                    open={toast.open}
                    autoHideDuration={3000}
                    onClose={this.handleCloseToast}
                    anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
                >
                    <Alert
                        onClose={this.handleCloseToast}
                        severity="warning"
                        variant="filled"
                        data-error-code={toast.code}
                    >
                        {toast.message}
                    </Alert>
                </Snackbar>
            </div>
        )
    }
}



const mapState = (state) => {
    return {
        questions: state.questions,
        trayCount: selectTrayCount(state),
        isInTray: (listingId) => selectIsInTray(state, listingId),
    }
}

const mapDispatch = (dispatch) => {
    return {
        resetState: () => dispatch(resetState()),
        addToTray: (item) => dispatch(addToTray(item)),
        ensureSession: (opts) => dispatch(ensureSession(opts)),
    }
}

export default connect(mapState, mapDispatch)(Result)
