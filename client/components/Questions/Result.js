import React, { Component } from 'react';
import { connect } from 'react-redux';
import { Link } from 'react-router-dom';
import Navigation from './components/Navigation'
import RestartAltIcon from '@mui/icons-material/RestartAlt';
import { Button, Card, Snackbar } from '@mui/material';
import CardMedia from '@mui/material/CardMedia';
import {
    resetState,
    addToTray,
    saveQuestionSession,
    selectTrayItems,
    QCT_E001,
    QCT_E002,
    QCT_E006,
} from '../../store';

/** 错误码到用户可见文案的映射（PRD 5.2 / 5.3 / 附录 J）。 */
const ERROR_TEXT = {
    [QCT_E001]: '该礼物已在对比托盘中',
    [QCT_E002]: '对比托盘最多 4 件，请先移除后再添加',
    [QCT_E006]: '价格无法解析，无法加入对比',
};

class Result extends Component {
    constructor(props) {
        super(props)
        this.state = {
            categoryData: [],
            selectedBudget: props.state.questions.budget,
            selectedCategory: props.state.questions.category,
            selectedPerson: props.state.questions.person,
            snackOpen: false,
            snackMsg: '',
            snackCode: '',
        }
        this.findFinalProductNames = this.findFinalProductNames.bind(this)
        this.handleAddToTray = this.handleAddToTray.bind(this)
        this.handleSnackClose = this.handleSnackClose.bind(this)
    }

    componentDidMount() {
        const { selectedCategory, selectedPerson, selectedBudget } = this.state
        // 进入结果页写入 session 快照（PRD 4.3 / 7-M1）
        this.props.saveSession(this.props.state.questions, this.props.location.pathname)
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

    /**
     * 点击「加入对比」：dispatch addToTray（校验在 thunk 内），失败时展示可见提示。
     * @param {object} result 单条 Etsy 结果对象。
     * @returns {void}
     */
    handleAddToTray(result) {
        const input = {
            listingId: result.listing_id != null ? result.listing_id : result.id,
            title: result.title,
            price: result.price,
            imageUrl: result.MainImage ? result.MainImage.url_fullxfull : '',
            productUrl: result.url,
        }
        const res = this.props.addToTray(input, this.props.state.questions)
        if (!res.ok) {
            this.setState({
                snackOpen: true,
                snackMsg: ERROR_TEXT[res.code] || '加入对比失败',
                snackCode: res.code,
            })
        }
    }

    handleSnackClose() {
        this.setState({ snackOpen: false })
    }

    findFinalProductNames() {
        const { results } = this.state.categoryData
        const { trayItems } = this.props
        const productName = results?.map((result) => {
            const image = result.MainImage.url_fullxfull
            const listingId = result.listing_id != null ? result.listing_id : result.id
            const inTray = trayItems.some(
                (it) => String(it.listingId) === String(listingId)
            )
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
                        ${result.price}
                    </li>
                    <li>
                        <Button
                            variant='outlined'
                            size='small'
                            disabled={inTray}
                            data-error-code=''
                            onClick={() => this.handleAddToTray(result)}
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
        return (
            <div>
                <h1 className='questionsH1'>你的个性化礼物推荐：</h1>
                <div className='results-div'>
                    {findFinalProductNames()}
                </div>
                <div className='startOverBtn'>
                <Button variant="outlined" sx={{ fontSize: '20px', textTransform: 'none', padding: '.5rem .5rem .5rem 1rem', color: 'black'}}>
                    <Navigation text="重新开始" to='/questions' onClick={() => this.props.resetState()} />
                    <RestartAltIcon  sx={{margin: 'auto auto auto 5px'}}fontSize="medium" color='secondary' />
                </Button>
                </div>
                <Snackbar
                    open={this.state.snackOpen}
                    autoHideDuration={4000}
                    onClose={this.handleSnackClose}
                    message={this.state.snackMsg}
                    data-error-code={this.state.snackCode}
                />
            </div>
        )
    }
}
    

const mapState = (state) => {
    return {
        state,
        trayItems: selectTrayItems(state),
    }
}

const mapDispatch = (dispatch) => {
    return {
        resetState: () => dispatch((resetState())),
        addToTray: (input, questions) => dispatch(addToTray(input, questions)),
        saveSession: (questions, resultPath) => dispatch(saveQuestionSession(questions, resultPath)),
    }
}

export default connect(mapState, mapDispatch)(Result)
