import React, { Component } from 'react';
import { connect } from 'react-redux';
import { setPerson } from '/client/store';
import ReturnAndContinue from './components/ReturnAndContinue'

const PERSON_OPTIONS = [
    { label: '妈妈', value: 'mom' },
    { label: '兄弟姐妹', value: 'sibling' },
    { label: '同事', value: 'coworker' },
    { label: '侄女', value: 'niece' },
    { label: '孙子辈', value: 'grandchild' },
    { label: '孙子', value: 'grandson' },
    { label: '爸爸', value: 'dad' },
    { label: '父母', value: 'parents' },
    { label: '奶奶/外婆', value: 'grandma' },
    { label: '姐妹', value: 'sister' },
    { label: '爷爷/外公', value: 'grandpa' },
    { label: '兄弟', value: 'brother' },
    { label: '祖父母', value: 'grandparent' },
    { label: '孙女', value: 'granddaughter' },
    { label: '伴侣', value: 'partner' },
    { label: '情侣', value: 'couple' },
    { label: '表/堂兄弟姐妹', value: 'cousin' },
    { label: '孩子', value: 'child' },
    { label: '儿子', value: 'son' },
    { label: '女儿', value: 'daughter' },
    { label: '客户', value: 'client' },
    { label: '老板', value: 'boss' },
    { label: '侄子', value: 'nephew' },
    { label: '阿姨', value: 'aunt' },
    { label: '叔叔', value: 'uncle' },
]

class Person extends Component {
    constructor(props) {
        super(props);
        this.state = {
            suggestions: [],
            text: '',
            searchValue: '',
        }
        this.onTextChange = this.onTextChange.bind(this)
        this.selectedText = this.selectedText.bind(this)
        this.renderSuggestions = this.renderSuggestions.bind(this)
        this.handleSubmit = this.handleSubmit.bind(this)
    }

    onTextChange(ev) {
        const value = ev.target.value;
        const { budget } = this.props
        let suggestions = [];
        if (value.length > 0) {
            const regex = new RegExp(`^${value}`, 'i');
            suggestions = PERSON_OPTIONS.filter(
                (p) => regex.test(p.label) || regex.test(p.value)
            )
        } else if (value.length === 0) {
            suggestions = PERSON_OPTIONS.slice(0, 5)
        }
        this.setState(() => ({
            suggestions,
            text: value,
            searchValue: value,
        }))

        this.props.history.push({
            pathname: `/questions/person/:budget=${budget}:person=${value}`,
            state: { suggestions: `${value}`}
        })
    }


    selectedText(option) {
        this.setState(() => ({
            text: option.label,
            searchValue: option.value,
            suggestions: []
        }))
        this.props.dispatch(setPerson(option.value))
    }
    renderSuggestions() {
        const { suggestions } = this.state;
        if (suggestions.length === 0) {
            return null;
        }
        return (
            <ul className='person-suggestions'>
                {
                    suggestions.map((item, index) => (
                        <li key={index} onClick={() => this.selectedText(item) }>
                            {item.label}
                        </li>
                    ))
                }
            </ul>
        )
    }

    handleSubmit(ev) {
        ev.preventDefault()
        this.props.dispatch(setPerson(this.state.searchValue || this.state.text))
    }
    render() {
        const { text } = this.state;
        const { onTextChange, handleSubmit } = this;
        const { budget } = this.props;
        const personParam = this.state.searchValue || text || 'n/a';
        return (
            <div className='persons-div'>
                <div className='person-div'>
                <h1 className='questionsH1'>你在为谁选礼物？</h1>
                <form onSubmit={handleSubmit} className='person-form'>
                    <input className='query' type='text' onChange={onTextChange} value={text} placeholder='妈妈、兄弟姐妹、同事…' />
                    {this.renderSuggestions()}
                    <span></span>
                </form>
                </div>
                <div className='person-bottom-div'>
                <ReturnAndContinue
                    returnPath={`/questions/budget/:budget=${budget}`}
                    continuePath={`/questions/category/:budget=${budget}:person=${personParam}`}
                    className='person-return'
                />
                </div>
            </div>
        )
    }
}

const mapState = (state) => {
    return {
        person: state.questions.person,
        budget: state.questions.budget
    }
}

export default connect(mapState)(Person)
