import axios from "axios"
const apiUrl=import.meta.env.VITE_API_URL

const getReviewById=async({id,page=1,limit=10})=>{
    const {data}=await axios.get(`${apiUrl}/books/${id}/reviews?page=${page}&limit=${limit}`)
    return data
}

const updateReview=async({id,content,status,token})=>{
    const {data}=await axios.patch(`${apiUrl}/reviews/${id}`,{
        content,
        status
    },{
        headers:{
            Authorization: `Bearer ${token}`
        }
    })

    return data
}
const createReview=async({id,content,token})=>{
    const {data}=await axios.post(`${apiUrl}/books/${id}/reviews`,{
        content,
    },{
        headers:{
            Authorization: `Bearer ${token}`
        }
    })

    return data
}

const deleteReview=async({id,token})=>{
    const {data}=await axios.delete(`${apiUrl}/reviews/${id}`,{
        headers:{
            Authorization: `Bearer ${token}`
        }
    })

    return data
}

export {
    getReviewById,
    updateReview,
    deleteReview,
    createReview
}