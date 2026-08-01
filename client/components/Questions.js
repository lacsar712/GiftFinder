import React from 'react';
import { Link } from 'react-router-dom';
import { Button } from '@mui/material';
import { connect } from 'react-redux';

const Questions = ({ initialBudget }) => {
    return (
        <div className='questions-div'>
            <h1 className='questionsH1'>专为你精选的礼物！</h1>
            <p>只需回答 3 个问题，即可获得来自 Etsy 的个性化商品推荐<br/>为你挑选 8 个个性化礼物灵感</p>

            <Button 
                variant="outlined" 
                href={`/questions/budget/:budget=${initialBudget}`} 
                sx={{ 
                    padding: '1rem',
                    fontWeight: 'bolder',
                    margin: '20px',
                    fontSize: '16px',
                    color: 'black', 
                    border: '1px solid #e8e9ff',
                    backgroundColor: '#0000ff33',
                    "&:hover": {
                        border: '1px solid white',
                        color: 'black',
                        backgroundColor: '#0000ff33',
                        boxShadow: '12px 12px 2px 1px white'
                    },
                    "&:active": {
                        boxShadow: "12px 12px 2px 1px white",
                        background: "white",
                        color: 'black'
                      }
                }}>
                点击开始
            </Button>
        </div>

    )
}

const mapState = (state) => {
    return {
        initialBudget: state.questions.budget
    }
}

export default connect (mapState)(Questions)