import { useContext } from "react"
import { AuthContext } from "../AuthProvider"
import { loginUser, registerUser } from "../../../api/authApi"
import { jwtDecode } from "jwt-decode"

export const useAuthContext=()=>{
    const {state,dispatch}=useContext(AuthContext)

    const register=async({username,email,password})=>{
        try{
            const access_token= await registerUser({username,email,password})
            jwtDecode(access_token) // an unreadable token must not reach the reducer

            dispatch({
                type: 'REGISTER',
                payload: access_token
            })

            return {success:true}
        }catch(error){
            return {success: false, message: typeof error === 'string' ? error : 'Registration failed'}
        }
    }

    const login=async({email,password})=>{
        try{
            const access_token=await loginUser({email,password})
            const user=jwtDecode(access_token)
            dispatch({
                type:'LOGIN',
                payload: access_token
            })
            return {success:true,user}
        }catch(error){
            return {success: false,message: typeof error === 'string' ? error : 'Login Failed'}
        }
    }

    const logout=()=>{
        dispatch({
            type: 'LOGOUT'
        })

        return
    }

    return {
        state,
        register,
        login,
        logout,
        access_token:state.access_token,
        user:state.user
    }
}