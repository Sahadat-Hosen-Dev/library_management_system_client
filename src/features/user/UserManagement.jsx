
import { useState } from 'react';
import { useUsers } from './hooks/useUserQueries';
import { UserTable } from './components/UserTable';
import SelectField from '../../components/ui/SelectField';
import { Box, Typography } from '@mui/material';
import PaginationControlled from '../../components/shared/PaginationControlled';
import LoadingUi from '../../components/shared/LoadingUi';
import ShowError from '../../components/shared/ShowError';

export const UserManagement = () => {
    const [pageCount,setPageCount]=useState(1)
    const [filterValue,setFilterValue]=useState('all')

    const params={
        page:pageCount,
        limit:10,
        sort_type:'dsc',
        sort_by:'updatedAt',
        search:filterValue==='all' ? '' : filterValue,
    }

    const {data,isPending,isError,isPlaceholderData}=useUsers(params)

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
            <Typography variant='h4' sx={{fontWeight:'bold',textAlign:'center'}}>User Management</Typography>
            <SelectField label='Filter by role' value={filterValue} onChange={handleChangeFilterValue} options={[{value:'all',label:'All'},{value:'user',label:'User'},{value:'admin',label:'Admin'}]}></SelectField>
            <UserTable users={data.data} page={Number(page)} limit={Number(limit)}></UserTable>

            {
                totalPage>1 && (
                    <PaginationControlled page={Number(page)} count={totalPage} handleChange={handleChange}></PaginationControlled>
                )
            }
        </Box>
    );
};

UserManagement.displayName='UserManagement'
