import { Box, Typography } from '@mui/material';
import React, { useState } from 'react';
import { useMyBookIssues } from './hooks/useBookIssueQueries';
import { useDeleteBookIssue } from './hooks/useBookIssueMutations';
import LoadingUi from '../../components/shared/LoadingUi';
import ShowError from '../../components/shared/ShowError';
import BookIssuesTable from './components/BookIssuesTable';
import PaginationControlled from '../../components/shared/PaginationControlled';

export const BookIssues=()=>{
    const [pageCount,setPageCount]=useState(1)

    const params={
        page:pageCount,
        limit:10,
        sort_type:'dsc',
        sort_by:'updatedAt',
    }

    const {data,isPending,isError,isPlaceholderData}=useMyBookIssues(params)
    const {mutate:deleteBookIssue}=useDeleteBookIssue()

    // Step back a page when the current one has no rows left
    if(!isPlaceholderData && data?.data?.length===0 && pageCount>1){
        setPageCount(pageCount-1)
    }

    if(isPending) return <LoadingUi></LoadingUi>
    if (isError && !data) return <ShowError></ShowError>

    const {page,totalPage,limit}=data.pagination

    const handleChange=(event,value)=>{
        const numberValue=Number(value)
        setPageCount(numberValue)
    }

    return (
        <Box sx={{mt:15}}>
            <Typography variant='h5' sx={{fontWeight:'bold',textAlign:'center',mb:2}}>Issued Books List</Typography>
            <BookIssuesTable bookIssues={data.data} limit={limit} page={page} handleDeleteBookIssue={deleteBookIssue}></BookIssuesTable>
            {
                totalPage>1 && (
                    <PaginationControlled page={Number(page)} count={totalPage} handleChange={handleChange}></PaginationControlled>
                )
            }
        </Box>
    );
};

BookIssues.displayName='BookIssues'
