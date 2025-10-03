import { authEnpoints } from '@/endpoints/auth.endpoints'
import React from 'react'

const LoggedIn = () => {
    const {user} = authEnpoints();
  return (
    <div className='flex flex-col'>
      You are logged in..
      <span>Username is: {user.username}</span>
      <span>Name is: {user.name}</span>
      <span>Email is: {user.email}</span>
      <span>Projects are: {user.projects}</span>
    </div>
  )
}

export default LoggedIn
