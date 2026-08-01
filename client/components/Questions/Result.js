import React, { Component } from 'react';
import { connect } from 'react-redux';
import { Link } from 'react-router-dom';
import Navigation from './components/Navigation'
import RestartAltIcon from '@mui/icons-material/RestartAlt';
import { Alert, Button, Card, Snackbar } from '@mui/material';
import CardMedia from '@mui/material/CardMedia';
import { addToTray, saveSessionSnapshot } from '../../store/qct/actions';
import { selectIsInTray } from '../../store/qct/selectors';
import { formatPrice, qctErrorMessage } from '../../store/qct/format';

class Result extends Component {
    constructor(props) {
        super(props)
        this.state = {
            categoryData: [],
            selectedBudget: props.state.questions.budget,
            selectedCategory: props.state.questions.category,
            selectedPerson: props.state.questions.person,
            feedback: { open: false, message: '', code: '' },
        }
        this.findFinalProductNames = this.findFinalProductNames.bind(this)
        this.handleAddToTray = this.handleAddToTray.bind(this)
        this.handleCloseFeedback = this.handleCloseFeedback.bind(this)
    }

    componentDidMount() {
        const { selectedCategory, selectedPerson, selectedBudget } = this.state
        // 进入结果页即写入 session 快照（PRD 4.3）
        this.props.saveSessionSnapshot(this.props.location.pathname)
        if (this.props.location.pathname.includes(selectedCategory)) {
            const maxBudget = selectedBudget.toString().slice(0,2).padEnd(5, '.00')
            const minBudget = (selectedBudget - 10).toString().slice(0,2).padEnd(5, '.00')

            //https://cors-anywhere.herokuapp.com/corsdemo  
            //`https://cors-anywhere.herokuapp.com/openapi.etsy.com/v2/listings/active?&limit=50&api_key=igx6b90unhkjik68jacmq0jc`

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
        const res = this.props.addToTray({
            listingId: result.listing_id,
            title: result.title,
            price: result.price,
            imageUrl: result.MainImage ? result.MainImage.url_fullxfull : '',
            productUrl: result.url,
            resultPath: this.props.location.pathname,
        })
        if (!res.ok) {
            this.setState({
                feedback: { open: true, message: qctErrorMessage(res.code), code: res.code },
            })
        }
    }

    handleCloseFeedback() {
        this.setState({ feedback: { open: false, message: '', code: '' } })
    }

    findFinalProductNames() {
        const { results } = this.state.categoryData
        const { state } = this.props
        const productName = results?.map((result) => {
            const image = result.MainImage ? result.MainImage.url_fullxfull : ''
            const inTray = selectIsInTray(state, result.listing_id)
            return (
                <div key={result.id}>
                    <Card varient='outlined'>
                        <CardMedia
                            component='img'
                            height='300px'
                            width='auto'
                            image={`${image}`}
                        />
                    </Card>
                    <li>
                        <a href={`${result.url}`}>{result.title}</a>
                    </li>
                    <li>
                        {formatPrice(result.price)}
                    </li>
                    <li>
                        <Button
                            variant='outlined'
                            size='small'
                            disabled={inTray}
                            onClick={() => this.handleAddToTray(result)}
                            sx={{ textTransform: 'none' }}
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
        const { results, params } = this.state.categoryData
        const { findFinalProductNames } = this;
        const { feedback } = this.state;
        return (
            <div>
                <h1 className='questionsH1'>你的个性化礼物推荐：</h1>
                <div className='results-div'>
                    {findFinalProductNames()}
                </div>
                <div className='startOverBtn'>
                <Button variant="outlined" sx={{ fontSize: '20px', textTransform: 'none', padding: '.5rem .5rem .5rem 1rem', color: 'black'}}>
                    <Navigation text="重新开始" to='/questions' onClick={() => dispatch(resetState())} />
                    <RestartAltIcon  sx={{margin: 'auto auto auto 5px'}}fontSize="medium" color='secondary' />
                </Button>
                </div>
                <Snackbar
                    open={feedback.open}
                    autoHideDuration={3000}
                    onClose={this.handleCloseFeedback}
                    anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
                >
                    <Alert
                        severity='warning'
                        onClose={this.handleCloseFeedback}
                        data-error-code={feedback.code}
                    >
                        {feedback.message}
                    </Alert>
                </Snackbar>
            </div>
        )
    }
}
    

const mapState = (state) => {
    return {
        state
    }
}

const mapDispatch = (dispatch) => {
    return {
        resetState: () => dispatch((resetState())),
        addToTray: (itemInput) => dispatch(addToTray(itemInput)),
        saveSessionSnapshot: (resultPath) => dispatch(saveSessionSnapshot(resultPath)),
    }
}

export default connect(mapState, mapDispatch)(Result)