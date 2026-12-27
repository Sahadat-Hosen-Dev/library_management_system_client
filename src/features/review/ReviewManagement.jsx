import React, { useState } from 'react';
import { Box } from '@mui/material';
import LoadingUi from '../../components/shared/LoadingUi';
import { useReviews } from './hooks/useReviewQueries';
import TextField from '../../components/ui/TextField';
import ReviewLists from './components/ReviewLists';
import ReviewCreateFrom from './components/ReviewCreateFrom';
import PaginationControlled from '../../components/shared/PaginationControlled';

export const ReviewManagement = ({id}) => {
    const [pageCount,setPageCount]=useState(1)

    const {data,isPending,isError}=useReviews(id,{page:pageCount,limit:10})

    if(!id) return <LoadingUi></LoadingUi>

    const pagination=data?.pagination

    const handleChange=(event,value)=>{
        const numberValue=Number(value)
        setPageCount(numberValue)
    }

    return (
        <Box sx={{mt:10,mb:10}}>
            <TextField sx={{textAlign:'center'}}>Reviews</TextField>
            <ReviewCreateFrom id={id}></ReviewCreateFrom>
            <ReviewLists
                reviews={data?.data || []}
                page={Number(pagination?.page)}
                limit={Number(pagination?.limit)}
                isLoading={isPending}
                error={isError}
            ></ReviewLists>
            {
                pagination?.totalPage>1 && (
                    <Box sx={{mt:5}}>
                        <PaginationControlled sx={{justifyContent:'center'}} handleChange={handleChange} page={Number(pagination.page)} count={pagination.totalPage}></PaginationControlled>
                    </Box>
                )
            }
        </Box>
    );
};
