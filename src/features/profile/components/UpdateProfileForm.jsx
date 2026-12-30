import React from 'react';
import InputField from '../../../components/ui/InputField';
import { Controller, useForm } from 'react-hook-form';
import ButtonField from '../../../components/ui/ButtonField';
import { Box, Typography } from '@mui/material';
import Grid from '@mui/material/Grid';
import { useUpdateProfile } from '../hooks/useProfileMutations';
const UpdateProfileForm = ({profile,handleClose}) => {
    const details=profile?.profile
    const {handleSubmit,control,reset,formState:{dirtyFields}}=useForm({
        defaultValues:{
            username:profile?.username ?? '',
            firstName:details?.firstName ?? '',
            lastName:details?.lastName ?? '',
            phone:details?.phone ?? '',
            city:details?.city ?? '',
            village:details?.village ?? '',
            // a date input only accepts yyyy-mm-dd
            dateOfBirth:details?.dateOfBirth?.slice(0,10) ?? ''
        }
    })
    const {mutate:updateProfile,isPending}=useUpdateProfile()
    const onSubmit=(data)=>{
        const formData = new FormData();

        // only what the user changed is sent
        for (const key in dirtyFields) {
            formData.append(key, data[key]);
        }

        updateProfile({formData},{
            onSuccess:()=>{
                reset()
                handleClose()
            }
        })
    }

    return (
        <>
            <form onSubmit={handleSubmit(onSubmit)}>

                 <Box sx={{ flexGrow: 1,mt:5}}>
                    <Grid container spacing={2}>
                        <Grid sx={{display:'flex',justifyContent:'center'}} size={{xs:12,sm:6,md:6}}>
                        <Controller 
                    name='username'
                    control={control}
                    render={({field})=><InputField size='small' label='Username' type='text' name='username'  {...field}/>}
                />
                        </Grid>

                        <Grid sx={{display:'flex',justifyContent:'center'}} size={{xs:12,sm:6,md:6}}>
                        <Controller
                        name='firstName'
                        control={control}
                        render={({field})=><InputField size='small' label='First Name' type='text' name='firstname' {...field} />}
                    
                    />
                        </Grid>

                        <Grid sx={{display:'flex',justifyContent:'center'}} size={{xs:12,sm:6,md:6}}>
                        <Controller
                        name='lastName'
                        control={control}
                        render={({field})=><InputField size='small' label='Last Name' type='text' name='lastName' {...field} />}
                    
                    />
                        </Grid>

                        <Grid sx={{display:'flex',justifyContent:'center'}} size={{xs:12,sm:6,md:6}}>
                            <Controller
                        name='phone'
                        control={control}
                        render={({field})=><InputField size='small' label='Phone' type='text' name='phone' {...field} />}
                    
                    />
                        </Grid>

                        <Grid sx={{display:'flex',justifyContent:'center'}} size={{xs:12,sm:6,md:6}}>
                        <Controller
                        name='city'
                        control={control}
                        render={({field})=><InputField size='small' label='City' type='text' name='city' {...field} />}
                    
                    />
                        </Grid>
                        <Grid sx={{display:'flex',justifyContent:'center'}} size={{xs:12,sm:6,md:6}}>
                        <Controller
                        name='village'
                        control={control}
                        render={({field})=><InputField size='small' label='Village' type='text' name='village' {...field} />}
                    
                    />
                        </Grid>

                        <Grid sx={{display:'flex',justifyContent:'center'}} size={{xs:12,sm:6,md:6}}>
                            <Box>
                                <Typography>Date of Birth</Typography>
                    <Controller
                        name='dateOfBirth'
                        control={control}
                        render={({field})=><InputField size='small' label='' type='date' name='dateOfBirth' {...field} />}
                    
                    />
                            </Box>
                        </Grid>
                    </Grid>
                </Box>

               <Box sx={{mt:2,textAlign:'center'}}>
                    <ButtonField size='small' disabled={isPending}>submit</ButtonField>
               </Box>
            </form>
        </>
    );
};

export default UpdateProfileForm;