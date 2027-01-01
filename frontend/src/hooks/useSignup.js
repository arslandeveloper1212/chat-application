import { useState } from "react"
import toast from 'react-hot-toast';
import { apiUrl } from "../config/api";
const useSignup = () => {
 const [loading, setLoading] = useState(false);
 const signup = async({fullName,email,password,confirmPassword,gender,profilePic})=>{
const success = handleInputErrors({fullName,email,password,confirmPassword,gender})
 if(!success) return false;

    setLoading(true);
try{
const formData = new FormData();
formData.append("fullName", fullName);
formData.append("email", email);
formData.append("password", password);
formData.append("confirmPassword", confirmPassword);
formData.append("gender", gender);
if (profilePic) formData.append("profilePic", profilePic);
const res = await fetch(apiUrl("/api/auth/signup"),{
    method:"POST",
    credentials:"include",
    body: formData
})
    const data = await res.json();
    if(!res.ok || data.error){
        throw new Error(data.error || `HTTP error! Status: ${res.status}`)
    }
    toast.success("Signup successful!");
    return true;


}catch(error){
    toast.error(error.message);
    return false;
}finally{
    setLoading(false);
}
}
    return {loading, signup}
};

export default useSignup


function handleInputErrors({fullName,email,password,confirmPassword,gender}){
if(!fullName || !email || !password || !confirmPassword || !gender){
    toast.error('Please fill in all fields')
    return false
}
if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)){
    toast.error('Please enter a valid email address')
    return false
}
if(password.length < 6){
    toast.error('Password must be at least 6 characters')
    return false
}
if(password !== confirmPassword){
    toast.error('Passwords do not match')
    return false
}

if(password.length < 6){
    toast.error('Password must be at least 6 characters')
    return false
}
return true
}