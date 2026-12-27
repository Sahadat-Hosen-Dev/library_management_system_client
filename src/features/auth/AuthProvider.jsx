import { useEffect, useReducer } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { useNavigate } from "react-router";
import { toast } from "react-toastify";
import { SESSION_EXPIRED_EVENT } from "../../api/axios";
import { createContext } from "react";
import {jwtDecode} from 'jwt-decode';

const getStoredSession = () => {
    const token = localStorage.getItem("access_token")

    if (token) {
        try {
            const user = jwtDecode(token)
            if (!user.exp || user.exp * 1000 > Date.now()) {
                return { access_token: token, user }
            }
        } catch {
            // unreadable token: treated as logged out
        }
    }

    localStorage.removeItem('access_token')
    localStorage.removeItem('user')
    return { access_token: null, user: null }
}

const initialState = getStoredSession()

const reducer=(state,action)=>{
    switch(action.type){
        case 'REGISTER':
        case "LOGIN": {
            const token = action.payload;
            const user = jwtDecode(token);
            localStorage.setItem("access_token", token);
            localStorage.setItem("user", JSON.stringify(user));

            return { access_token: token, user };

            }

        case 'LOGOUT':
            localStorage.removeItem('access_token')
            localStorage.removeItem('user')
            return {access_token: null,user:null}
        default:
            throw new Error('Invalid action type')
    }
}

export const AuthContext=createContext({state: initialState,dispatch:()=>{}})

export const AuthProvider=({children})=>{
    const [state,dispatch]=useReducer(reducer,initialState)
    const navigate=useNavigate()
    const queryClient=useQueryClient()

    // After logout, drop cached data that no page is showing any more
    useEffect(()=>{
        if(!state.access_token){
            queryClient.removeQueries({type:'inactive'})
        }
    },[state.access_token,queryClient])

    // Follow a login or logout made in another tab
    useEffect(()=>{
        const handleStorage=({key})=>{
            if(key!=='access_token' && key!==null) return

            const {access_token}=getStoredSession()
            dispatch(access_token ? {type:'LOGIN',payload:access_token} : {type:'LOGOUT'})
        }

        window.addEventListener('storage',handleStorage)
        return ()=>window.removeEventListener('storage',handleStorage)
    },[])

    useEffect(()=>{
        const handleExpired=()=>{
            dispatch({type:'LOGOUT'})
            toast.error('Session expired, please log in again')
            navigate('/login',{replace:true})
        }

        window.addEventListener(SESSION_EXPIRED_EVENT,handleExpired)
        return ()=>window.removeEventListener(SESSION_EXPIRED_EVENT,handleExpired)
    },[navigate])

    return (
        <AuthContext.Provider value={{state,dispatch}}>
            {children}
        </AuthContext.Provider>
    )
}