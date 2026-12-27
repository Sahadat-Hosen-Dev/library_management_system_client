import axios from "axios"

const apiUrl=import.meta.env.VITE_API_URL


const getUserProfile=async({token,id})=>{

    const {data}=await axios.get(`${apiUrl}/users/${id}`,{
        headers:{
            Authorization: `Bearer ${token}`
        }
    })

    return data
}

const updateProfileApi=async({formData,token,id})=>{
    
    const {data}=await axios.patch(`${apiUrl}/users/${id}`,formData,{
        headers:{
            Authorization: `Bearer ${token}`
        }
    })

    return data
}

const getAllUsers=async({params,token})=>{
    const {page,limit,sort_by,sort_type,search}=params

    let query=`?page=${page}&limit=${limit}&sort_type=${sort_type}&sort_by=${sort_by}`;

    if(search){
        query += `&search=${encodeURIComponent(search)}`
    }
    const {data}=await axios.get(`${apiUrl}/users${query}`,{
        headers:{
            Authorization: `Bearer ${token}`
        }
    })

    return data;
}

const deleteUserApi=async({id,token})=>{
    const {data}=await axios.delete(`${apiUrl}/users/${id}`,{
        headers:{
            Authorization: `Bearer ${token}`
        }
    })

    return data
}

export {
    getUserProfile,
    updateProfileApi,
    getAllUsers,
    deleteUserApi
}