import React, { useState } from 'react';
import { Box, Typography } from '@mui/material';
import { useAllBookIssues } from './hooks/useBookIssueQueries';
import { useDeleteBookIssue } from './hooks/useBookIssueMutations';
import LoadingUi from '../../components/shared/LoadingUi';
import ShowError from '../../components/shared/ShowError';
import BookIssuesTable from './components/BookIssuesTable';
import PaginationControlled from '../../components/shared/PaginationControlled';
import SelectField from '../../components/ui/SelectField';

export const BookIssuesManagementAdmin = () => {
    const [pageCount,setPageCount]=useState(1)
    const [filterValue,setFilterValue]=useState('all')

    const params={
        page:pageCount,
        limit:10,
        sort_type:'dsc',
        sort_by:'updatedAt',
        search:filterValue==='all' ? '' : filterValue,
    }

    const {data,isPending,isError,isPlaceholderData}=useAllBookIssues(params)
    const {mutate:deleteBookIssue}=useDeleteBookIssue()

    // Step back a page when the current one has no rows left
    if(!isPlaceholderData && data?.data?.length===0 && pageCount>1){
        setPageCount(pageCount-1)
    }

    if(isPending) return <LoadingUi></LoadingUi>
    if (isError && !data) return <ShowError></ShowError>

    const {page,limit,totalPage}=data.pagination

    const handleChange=(event,value)=>{
        const numberValue=Number(value)
        setPageCount(numberValue)
    }

    const handleChangeFilterValue = (event) => {
        setFilterValue(event.target.value)
        setPageCount(1)
    };

    return (
        <Box sx={{mt:2,mb:10}}>
            <Typography variant='h4' sx={{fontWeight:'bold',textAlign:'center'}}>Book Issue Management</Typography>
            <SelectField
                label='Filter by status'
                value={filterValue}
                onChange={handleChangeFilterValue}
                options={[
                    {label:'all',value:'all'},
                     { label: 'pending', value: 'pending' },
                    { label: 'cancelled', value: 'cancelled' },
                    { label: 'overdue', value: 'overdue' }, // ✅ Capital D
                    { label: 'returned', value: 'returned' },
                    { label: 'public_hand', value: 'public_hand' },
                ]}
            
            
            />
            <BookIssuesTable role='admin' page={page} limit={limit} bookIssues={data.data} handleDeleteBookIssue={deleteBookIssue}></BookIssuesTable>

            {
                totalPage>1 && (
                    <PaginationControlled 
                        page={Number(page)}
                        count={totalPage}
                        handleChange={handleChange}
                    ></PaginationControlled>
                )
            }
            
        </Box>
    );
};

BookIssuesManagementAdmin.displayName='BookIssuesManagementAdmin'
