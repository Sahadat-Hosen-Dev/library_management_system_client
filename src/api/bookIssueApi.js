import axios from "axios"
const apiUrl=import.meta.env.VITE_API_URL

const createBookIssue=async({bookId,status='pending',token})=>{
    const {data}=await axios.post(`${apiUrl}/bookIssues`,{
        bookId,
        status
    },{
        headers:{
            Authorization: `Bearer ${token}`
        }
    })
    return data
}

const getSingleBookIssue=async({id,token})=>{
    const {data}=await axios.get(`${apiUrl}/bookIssues/${id}?expand=book%2Cauthor`,{
        headers:{
            Authorization: `Bearer ${token}`
        }
    })

    return data;

}

const getBookIssuesByUserId=async({params,token,id})=>{
    const {page,limit,sort_by,sort_type}=params

    const query=`?page=${page}&limit=${limit}&sort_type=${sort_type}&sort_by=${sort_by}`;

    const {data}=await axios.get(`${apiUrl}/users/${id}/bookIssues/${query}`,{
        headers:{
            Authorization: `Bearer ${token}`
        }
    })
    return data
}

const deleteBookIssueApi=async({id,token})=>{

    const {data}=await axios.delete(`${apiUrl}/bookIssues/${id}`,{
        headers:{
            Authorization: `Bearer ${token}`
        }
    })

    return data;

}

const getAllBookIssues=async({params,token})=>{
    const {page,limit,sort_by,sort_type,search}=params

    let query = `?page=${page}&limit=${limit}&sort_type=${sort_type}&sort_by=${sort_by}`;

    if (search) {
        query += `&search=${encodeURIComponent(search)}`;
    }

    const {data}=await axios.get(`${apiUrl}/bookIssues/${query}`,{
        headers: {
            Authorization: `Bearer ${token}`
        }
    })

    return data;
}

const updateStatusApi=async({id,status,token})=>{
    const {data}=await axios.patch(`${apiUrl}/bookIssues/${id}`,{status},{
        headers: {
            Authorization: `Bearer ${token}`
        }
    })

    return data
}

export {
    createBookIssue,
    getSingleBookIssue,
    getBookIssuesByUserId,
    deleteBookIssueApi,
    getAllBookIssues,
    updateStatusApi
}