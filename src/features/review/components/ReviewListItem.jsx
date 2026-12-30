import { Avatar, Box, Typography } from '@mui/material';
import React from 'react';
import TextField from '../../../components/ui/TextField';
import ImageField from '../../../components/ui/ImageField';
import IconButtonField from '../../../components/ui/IconButtonField';
import EditIcon from '@mui/icons-material/Edit';
import DeleteIcon from '@mui/icons-material/Delete';
import ModalUi from '../../../components/shared/ModalUi';
import InputField from '../../../components/ui/InputField';
import { Controller, useForm } from 'react-hook-form';
import ButtonField from '../../../components/ui/ButtonField';
import { useDeleteReview, useUpdateReview } from '../hooks/useReviewMutations';
import { useAuthContext } from '../../auth/hooks/useAuthContext';
import { format } from 'date-fns';
import ConfirmDialog from '../../../components/shared/ConfirmDialog';

const EditReview=({id,content,handleClose})=>{
    const {control,handleSubmit,formState:{errors}}=useForm({
        defaultValues:{review:content ?? ''}
    })
    const {mutate:update,isPending}=useUpdateReview()
    const onSubmit=(data)=>{
        update({id,content:data.review},{onSuccess:handleClose})
    }
    return (
        <form onSubmit={handleSubmit(onSubmit)}>
            <Box sx={{display:'flex', justifyContent:'center',gap:5,flexWrap:'wrap'}}>
                <Controller
                    name='review'
                    control={control}
                    rules={{required:'This is required'}}
                    render={({field})=><InputField size='small' label='Review' error={!! errors.review} helperText={errors.review?.message} {...field} />}
                />

                <ButtonField size='small' disabled={isPending}>Edit</ButtonField>
            </Box>
        </form>
    )
}


const ReviewListItem = ({review,index,page,limit}) => {
    const {user:currentUser}=useAuthContext()
    const [open, setOpen] = React.useState(false);
    const handleOpen = () => setOpen(true);
    const handleClose = () => setOpen(false);
    const {mutate:deleteReview}=useDeleteReview()
    const [confirming,setConfirming]=React.useState(false)
    const author=review.user
    const authorName=author?.username
        || [author?.profile?.firstName,author?.profile?.lastName].filter(Boolean).join(' ')
        || 'Deleted user'
    return (
        <Box sx={{display:'flex',gap:'20px',mt:8}}>
            <Typography>{(page - 1) * limit + index + 1}</Typography>
            {
                review?.user?.profile?.avator ? (
                    <ImageField height='50px' width='50px' rounded='50px' img={review.user.profile.avator} />
                ) : (
                    <Avatar></Avatar>
                )
            }
            <Box sx={{display:'flex',flexDirection:'column',justifyContent:'center'}}>
                <TextField variant='subtitle2'>{authorName}</TextField>
                <TextField variant='body2'>{review.content}</TextField>
                <Typography variant='caption'>{format(new Date(review?.createdAt), 'M/d/yyyy h:mm a')}</Typography>
            </Box>
            {
                author && currentUser?._id === author._id &&  (
                    <Box>
                <IconButtonField><EditIcon onClick={handleOpen}></EditIcon></IconButtonField>
                <IconButtonField><DeleteIcon color='warning' onClick={()=>setConfirming(true)}></DeleteIcon></IconButtonField>
                <ModalUi open={open} handleClose={handleClose}>
                    <EditReview id={review?._id} content={review?.content} handleClose={handleClose}></EditReview>
                </ModalUi>
                <ConfirmDialog
                    open={confirming}
                    message='Delete this review?'
                    onConfirm={()=>deleteReview({id:review?._id})}
                    handleClose={()=>setConfirming(false)}
                />
            </Box>
                )
            }
        </Box>
    );
};

export default ReviewListItem;