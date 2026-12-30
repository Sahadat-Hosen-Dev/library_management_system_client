import { Box, Typography } from '@mui/material';
import React from 'react';
import UpdateProfileForm from './UpdateProfileForm';



const UpdateProfile = ({profile,handleClose}) => {
    return (
        <Box>
            <Typography sx={{textAlign:'center'}}>Update your profile</Typography>
            <UpdateProfileForm profile={profile} handleClose={handleClose}></UpdateProfileForm>
        </Box>
    );
};

export default UpdateProfile;