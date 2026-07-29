import React, { use } from 'react'
import { useState } from 'react'
import { useNavigate } from "react-router-dom";

export default function SignIn() {

    const [inp, setinp] = useState({ name: '', email: '', password: '' });
    let input = (e) => {
        setinp({ ...inp, [e.target.name]: e.target.value });
    };

let navigate = useNavigate();
    let mydata = (e) => {
        e.preventDefault();
        fetch('https://6979a1b7cc9c576a8e173761.mockapi.io/Products')
            .then((res) => res.json())
            .then((data) => {
                const user = data.find((u) => u.email === inp.email && u.password === inp.password);


            if(user.role == "admin"){
                navigate('/admin');
                localStorage.setItem('registered', JSON.stringify(user));
            }
               else if (user) {
                    alert('Login successful!');
                    navigate('/'); 
                    localStorage.setItem('registered', JSON.stringify(user));
                } else {
                    alert('Invalid email or password.');
                }
            });

    }

return (
    <div className="signin-container">
        <div className="signin-card">
            <h2>Sign In</h2>
            <form action="" onSubmit={mydata}>
                <input type="text" placeholder='Name' name='name' onChange={input} />
                <input type="text" placeholder="Email Address" name='email' onChange={input} />
                <input type="text" placeholder="Password" name='password' onChange={input} />

                <button type="submit">Sign In</button>
            </form>
        </div>
    </div>

)

}