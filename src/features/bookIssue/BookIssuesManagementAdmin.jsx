import React, { useState } from 'react';
import { Box, Paper, Typography } from '@mui/material';
import { statuses } from './components/status';
import PageHeader from '../../components/shared/PageHeader';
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

    const {page,limit,totalPage,totalItems}=data.pagination

    const handleChange=(event,value)=>{
        const numberValue=Number(value)
        setPageCount(numberValue)
    }

    const handleChangeFilterValue = (event) => {
        setFilterValue(event.target.value)
        setPageCount(1)
    };

    return (
        <Box>
            <PageHeader title='Book Issue Management' subtitle='Requests and borrowed books' />
            <Paper variant='outlined' sx={{ p: 2, borderRadius: 3 }}>
            <Box sx={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: 1, mb: 1 }}>
                <Typography color='text.secondary'>
                    {totalItems !== undefined && `${totalItems} found`}
                </Typography>
                <SelectField
                    label='Filter by status'
                    value={filterValue}
                    onChange={handleChangeFilterValue}
                    minWidth={180}
                    options={[
                        { label: 'All', value: 'all' },
                        ...Object.entries(statuses).map(([value, { label }]) => ({ value, label })),
                    ]}
                />
            </Box>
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
            </Paper>
        </Box>
    );
};

BookIssuesManagementAdmin.displayName='BookIssuesManagementAdmin'
